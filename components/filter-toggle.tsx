"use client";

import { motion, useReducedMotion, type Transition } from "motion/react";

// Lines of Lucide's ListFilter icon (24px grid) and where each ends up in the X.
const LINES = {
  closed: [
    { x1: 3, y1: 6, x2: 21, y2: 6, opacity: 1 },
    { x1: 7, y1: 12, x2: 17, y2: 12, opacity: 1 },
    { x1: 10, y1: 18, x2: 14, y2: 18, opacity: 1 },
  ],
  open: [
    { x1: 6, y1: 6, x2: 18, y2: 18, opacity: 1 },
    { x1: 12, y1: 12, x2: 12, y2: 12, opacity: 0 },
    { x1: 6, y1: 18, x2: 18, y2: 6, opacity: 1 },
  ],
};

const BACKGROUND = { tint: "rgba(0, 0, 0, 0.05)", white: "rgba(255, 255, 255, 1)" };

const morph: Transition = { duration: 0.4, ease: [0.32, 0.72, 0, 1] };

type Props = {
  open: boolean;
  onClick: () => void;
  /** Background of the button this toggle stands in for; it turns white while open. */
  variant?: "tint" | "white";
  /** Called once the icon has finished turning back into the filter icon. */
  onClosed?: () => void;
};

/** Filter button whose icon morphs into a close (X) icon while the filters are open. */
export function FilterToggle({ open, onClick, variant = "tint", onClosed }: Props) {
  const reduce = useReducedMotion() ?? false;
  const transition = reduce ? { duration: 0 } : morph;
  const state = open ? "open" : "closed";

  return (
    <motion.button
      type="button"
      aria-label={open ? "Close filters" : "Filters"}
      aria-expanded={open}
      onClick={onClick}
      initial={{ backgroundColor: BACKGROUND[variant] }}
      animate={{ backgroundColor: open ? BACKGROUND.white : BACKGROUND[variant] }}
      transition={transition}
      onAnimationComplete={() => {
        if (!open) onClosed?.();
      }}
      className="flex size-10 items-center justify-center rounded-full transition-transform duration-150 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
    >
      <motion.svg
        viewBox="0 0 24 24"
        className="size-[17px]"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        aria-hidden
        initial={{ rotate: 0 }}
        animate={{ rotate: open ? 90 : 0 }}
        transition={transition}
      >
        {LINES.closed.map((line, i) => (
          <motion.line
            key={i}
            initial={line}
            animate={LINES[state][i]}
            transition={transition}
          />
        ))}
      </motion.svg>
    </motion.button>
  );
}
