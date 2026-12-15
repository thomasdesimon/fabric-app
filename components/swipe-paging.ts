"use client";

import { useEffect, useRef } from "react";
import { animate, type AnimationPlaybackControls } from "motion/react";

/** "y" pages between products, "x" pages between photos of one product. */
type Axis = "x" | "y";

const LOCK_DISTANCE = 6; // px moved before the drag commits to one axis
const PAGE_DISTANCE = 0.15; // share of the page that must be dragged to turn it
const FLICK_VELOCITY = 0.3; // px/ms that turns the page regardless of distance

const running = new WeakMap<HTMLElement, AnimationPlaybackControls>();

const pageSize = (el: HTMLElement, axis: Axis) =>
  axis === "x" ? el.clientWidth : el.clientHeight;
const getScroll = (el: HTMLElement, axis: Axis) =>
  axis === "x" ? el.scrollLeft : el.scrollTop;
const setScroll = (el: HTMLElement, axis: Axis, value: number) => {
  if (axis === "x") el.scrollLeft = value;
  else el.scrollTop = value;
};

export const currentPage = (el: HTMLElement, axis: Axis) =>
  Math.round(getScroll(el, axis) / pageSize(el, axis));

/** Slides a scroll-snap container to a page. */
export function pageTo(el: HTMLElement, axis: Axis, page: number, reduce = false) {
  const size = pageSize(el, axis);
  const total = axis === "x" ? el.scrollWidth : el.scrollHeight;
  const last = Math.max(0, Math.round(total / size) - 1);
  const target = Math.min(last, Math.max(0, page)) * size;

  running.get(el)?.stop();
  // Snapping fights scripted scrolling, so it is off until the page has settled.
  el.style.scrollSnapType = "none";
  running.set(
    el,
    animate(getScroll(el, axis), target, {
      duration: reduce ? 0 : 0.38,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setScroll(el, axis, v),
      onComplete: () => {
        setScroll(el, axis, target);
        el.style.scrollSnapType = "";
      },
    }),
  );
}

export const galleryOf = (section: Element | null | undefined) =>
  section?.querySelector<HTMLElement>("[data-gallery]") ?? null;

/**
 * Lets a mouse swipe the feed the way a finger does. Touch and trackpads already
 * use native scrolling, which locks to one axis by itself.
 */
export function useMouseSwipe(reduce: boolean) {
  const dragged = useRef(false);
  const cleanup = useRef<(() => void) | null>(null);
  useEffect(() => () => cleanup.current?.(), []);

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    dragged.current = false;
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    cleanup.current?.();

    const feed = e.currentTarget;
    const gallery = galleryOf((e.target as Element).closest("section"));
    // The phone frame is scaled to fit the window; convert to screen pixels.
    const scale = feed.getBoundingClientRect().width / feed.offsetWidth || 1;
    const startX = e.clientX;
    const startY = e.clientY;
    let drag: { el: HTMLElement; axis: Axis; scroll: number; page: number } | null = null;
    let last = { pos: 0, time: e.timeStamp };
    let velocity = 0;

    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;
      if (!drag) {
        if (Math.hypot(dx, dy) < LOCK_DISTANCE) return;
        const axis: Axis = Math.abs(dx) > Math.abs(dy) && gallery ? "x" : "y";
        const el = axis === "x" ? gallery! : feed;
        running.get(el)?.stop();
        el.style.scrollSnapType = "none";
        drag = { el, axis, scroll: getScroll(el, axis), page: currentPage(el, axis) };
        dragged.current = true;
      }
      const pos = drag.axis === "x" ? dx : dy;
      const dt = ev.timeStamp - last.time;
      if (dt > 0) velocity = (pos - last.pos) / dt;
      last = { pos, time: ev.timeStamp };
      setScroll(drag.el, drag.axis, drag.scroll - pos);
    };

    const end = (ev: PointerEvent) => {
      cleanup.current?.();
      if (!drag) return;
      const { el, axis, page } = drag;
      const moved = last.pos / pageSize(el, axis);
      // Holding still before letting go is not a flick.
      const flick = ev.timeStamp - last.time < 80 && Math.abs(velocity) > FLICK_VELOCITY;
      const turn = flick
        ? -Math.sign(velocity)
        : Math.abs(moved) > PAGE_DISTANCE
          ? -Math.sign(moved)
          : 0;
      pageTo(el, axis, page + turn, reduce);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    cleanup.current = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      cleanup.current = null;
    };
  };

  /** A swipe that starts on a button must not also press it. */
  const onClickCapture = (e: React.MouseEvent) => {
    if (!dragged.current) return;
    dragged.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  return { onPointerDown, onClickCapture };
}
