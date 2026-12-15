"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";

type Ripple = { id: number; x: number; y: number };

/**
 * A small circular "finger" that follows the mouse inside the phone screen and
 * shows a ripple on tap. It never captures pointer events.
 */
export function TapCursor({
  targetRef,
  scale,
}: {
  targetRef: React.RefObject<HTMLDivElement | null>;
  scale: number;
}) {
  const reduce = useReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = targetRef.current;
    if (!el || !enabled) return;

    const toLocal = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { lx: (e.clientX - r.left) / scale, ly: (e.clientY - r.top) / scale };
    };
    const move = (e: PointerEvent) => {
      const { lx, ly } = toLocal(e);
      x.set(lx);
      y.set(ly);
      setVisible(true);
    };
    const down = (e: PointerEvent) => {
      const { lx, ly } = toLocal(e);
      setPressed(true);
      if (!reduce) {
        setRipples((rs) => [...rs, { id: Date.now() + Math.random(), x: lx, y: ly }]);
      }
    };
    const up = () => setPressed(false);
    const leave = () => {
      setVisible(false);
      setPressed(false);
    };

    // Capture phase so the cursor keeps tracking even if a child stops propagation.
    el.addEventListener("pointermove", move, true);
    el.addEventListener("pointerdown", down, true);
    window.addEventListener("pointerup", up, true);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move, true);
      el.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointerup", up, true);
      el.removeEventListener("pointerleave", leave);
    };
  }, [targetRef, enabled, scale, reduce, x, y]);

  if (!enabled) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[100]">
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            className="absolute size-10 rounded-full bg-black/15"
            style={{ left: r.x - 20, top: r.y - 20 }}
            initial={{ scale: 0.3, opacity: 0.6 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            onAnimationComplete={() =>
              setRipples((rs) => rs.filter((x) => x.id !== r.id))
            }
          />
        ))}
      </AnimatePresence>
      <motion.span
        className="absolute left-0 top-0 size-7 rounded-full border border-white/70 bg-black/25 shadow-[0_2px_8px_rgba(0,0,0,0.2)] backdrop-blur-[2px]"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        animate={{ opacity: visible ? 1 : 0, scale: pressed ? 0.75 : 1 }}
        transition={{ duration: reduce ? 0 : 0.15 }}
      />
    </div>
  );
}
