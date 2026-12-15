"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, type MotionValue } from "motion/react";
import type { Product } from "@/lib/products";
import { currentPage, pageTo } from "./swipe-paging";

/** Photos of one product: swipe sideways. Dots show how many there are. */
export function ProductGallery({
  product,
  priority,
  chromeOpacity,
  onSwipe,
}: {
  product: Product;
  priority?: boolean;
  chromeOpacity: MotionValue<number>;
  /** Called when a photo other than the first comes into view. */
  onSwipe?: () => void;
}) {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const onScroll = () => {
    const page = currentPage(ref.current!, "x");
    if (page === active) return;
    setActive(page);
    if (page > 0) onSwipe?.();
  };

  return (
    <>
      <div
        ref={ref}
        data-gallery
        onScroll={onScroll}
        className="no-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain"
      >
        {product.photos.map(({ src, label, zoom, x, y }, i) => (
          <div
            key={label}
            className="relative h-full w-full shrink-0 snap-start snap-always"
            aria-hidden={i !== active}
          >
            <div className="absolute left-0 top-[calc(50%-21.5px)] h-[537px] w-full -translate-y-1/2 overflow-hidden">
              <Image
                src={src}
                alt={`${product.brand} ${product.name}, ${label}`}
                fill
                priority={priority && i === 0}
                sizes={`${Math.round(393 * zoom)}px`}
                className="pointer-events-none select-none object-cover"
                style={
                  zoom === 1
                    ? undefined
                    : { transform: `scale(${zoom}) translate(${50 - x}%, ${50 - y}%)` }
                }
                draggable={false}
              />
            </div>
          </div>
        ))}
      </div>

      {product.photos.length > 1 && (
        <motion.div
          style={{ opacity: chromeOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-[143px] z-10 flex justify-center"
        >
          {product.photos.map(({ label }, i) => (
            <button
              key={label}
              type="button"
              aria-label={`Photo ${i + 1} of ${product.photos.length}: ${label}`}
              aria-current={i === active}
              onClick={() => pageTo(ref.current!, "x", i, reduce)}
              className="pointer-events-auto flex h-5 w-3.5 items-center justify-center focus-visible:outline-2 focus-visible:outline-black"
            >
              <span
                className={`size-1.5 rounded-full transition-colors duration-200 ${
                  i === active ? "bg-black" : "bg-black/20"
                }`}
              />
            </button>
          ))}
        </motion.div>
      )}
    </>
  );
}
