"use client";

import { useState } from "react";
import { motion, type MotionValue } from "motion/react";
import { ArrowUpRight, Bookmark, BookmarkCheck } from "lucide-react";
import type { Product } from "@/lib/products";
import { CompositionChart } from "./composition-chart";
import { IconButton } from "./icon-button";
import { ProductGallery } from "./product-gallery";
import { useToast } from "./toast";

/** One full-height product page of the feed. */
export function ProductScreen({
  product,
  priority,
  chromeOpacity,
  onPhotoSwipe,
}: {
  product: Product;
  priority?: boolean;
  /** Fades the buttons, texts and chart while the screen zooms. */
  chromeOpacity: MotionValue<number>;
  onPhotoSwipe?: () => void;
}) {
  const [saved, setSaved] = useState(false);
  const toast = useToast();

  const toggleSaved = () => {
    if (!saved) toast.show("Saved", { icon: BookmarkCheck });
    setSaved(!saved);
  };

  return (
    <section
      aria-label={`${product.brand}, ${product.name}`}
      className="relative h-full w-full shrink-0 snap-start snap-always bg-white"
    >
      <ProductGallery
        product={product}
        priority={priority}
        chromeOpacity={chromeOpacity}
        onSwipe={onPhotoSwipe}
      />

      {/* Only the buttons take the pointer, so swipes work over the text too. */}
      <motion.div
        style={{ opacity: chromeOpacity }}
        className="pointer-events-none absolute inset-x-5 bottom-[39px] [&_button]:pointer-events-auto"
      >
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 text-[15px] leading-[18px] tracking-[-0.15px]">
            <p className="truncate text-black/50">{product.brand}</p>
            <p className="truncate text-black/50">{product.name}</p>
            <p className="text-black">{product.price}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <IconButton
              icon={Bookmark}
              label={saved ? "Remove from saved" : "Save"}
              pressed={saved}
              onClick={toggleSaved}
              iconClassName={saved ? "fill-black" : ""}
            />
            <IconButton icon={ArrowUpRight} label={`Open on ${product.brand}`} />
          </div>
        </div>
        <div className="mt-5">
          <CompositionChart composition={product.composition} />
        </div>
      </motion.div>
    </section>
  );
}
