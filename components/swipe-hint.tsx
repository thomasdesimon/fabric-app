"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MoveHorizontal, MoveUp, type LucideIcon } from "lucide-react";

/**
 * First-use hint naming what each swipe direction does. Each line leaves once
 * the person has made that swipe.
 */
export function SwipeHint({ products, photos }: { products: boolean; photos: boolean }) {
  const reduce = useReducedMotion() ?? false;
  return (
    <AnimatePresence>
      {(products || photos) && (
        <motion.div
          key="hint"
          initial={{ opacity: 0, y: reduce ? 0 : 8 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.6, duration: 0.3 } }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          className="pointer-events-none absolute inset-x-0 bottom-[186px] flex justify-center"
        >
          <div className="flex flex-col gap-2 rounded-2xl bg-white/95 px-4 py-3 text-[13px] leading-4 tracking-[-0.1px] text-black shadow-[0_4px_20px_rgba(0,0,0,0.12)]">
            {products && (
              <Line icon={MoveUp} move={reduce ? undefined : { y: [2, -3, 2] }}>
                Swipe up for the next product
              </Line>
            )}
            {photos && (
              <Line icon={MoveHorizontal} move={reduce ? undefined : { x: [-3, 3, -3] }}>
                Swipe sideways for more photos
              </Line>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Line({
  icon: Icon,
  move,
  children,
}: {
  icon: LucideIcon;
  move?: { x?: number[]; y?: number[] };
  children: React.ReactNode;
}) {
  return (
    <p className="flex items-center gap-2.5">
      <motion.span
        animate={move}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <Icon className="size-4" strokeWidth={1.6} aria-hidden />
      </motion.span>
      {children}
    </p>
  );
}
