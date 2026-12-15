import type { Transition } from "motion/react";

/** Rect of a grid card, in the phone screen's own (unscaled) coordinates. */
export type TileRect = { x: number; y: number; w: number; h: number };

/** Where the feed zooms from / to. `rect: null` means "no card" (plain fade). */
export type ZoomGeometry = { rect: TileRect | null; screenW: number; screenH: number };

/** Ratio between the product photo and its grid card in the Figma file (130 / 174). */
const IMAGE_IN_TILE = 130 / 174;
/** The feed photo is centred 21.5px above the screen centre in the Figma file. */
const IMAGE_OFFSET_Y = 21.5;
const TILE_RADIUS = 8;

export const zoomTransition: Transition = {
  duration: 0.5,
  ease: [0.32, 0.72, 0, 1],
};

const lerp = (from: number, to: number, p: number) => from + (to - from) * p;

/**
 * Clip-path for zoom progress `p` (0 = cropped to the grid card,
 * 1 = full screen).
 */
export function clipAt(g: ZoomGeometry, p: number) {
  if (!g.rect || p >= 1) return "none";
  const { x, y, w, h } = g.rect;
  const top = lerp(y, 0, p);
  const left = lerp(x, 0, p);
  const right = lerp(g.screenW - (x + w), 0, p);
  const bottom = lerp(g.screenH - (y + h), 0, p);
  const radius = lerp(TILE_RADIUS, 0, p);
  return `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`;
}

/**
 * Transform for zoom progress `p`: at 0 the whole product screen is shrunk so
 * its photo lands exactly on the photo inside the grid card.
 */
export function transformAt(g: ZoomGeometry, p: number) {
  if (!g.rect) return { x: 0, y: 0, scale: 1 };
  const { x, y, w, h } = g.rect;
  const s = (w * IMAGE_IN_TILE) / g.screenW;
  const x0 = x + w / 2 - g.screenW / 2;
  const y0 = y + h / 2 - g.screenH / 2 + IMAGE_OFFSET_Y * s;
  return { x: lerp(x0, 0, p), y: lerp(y0, 0, p), scale: lerp(s, 1, p) };
}

/** The grid recedes slightly behind the opened product, TikTok-style. */
export const gridScaleAt = (p: number) => lerp(1, 0.94, p);
export const gridFilterAt = (p: number) => `brightness(${lerp(1, 0.85, p)})`;
