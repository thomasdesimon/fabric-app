"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, type MotionValue } from "motion/react";
import { ArrowUpRight, Bookmark, BookmarkCheck } from "lucide-react";
import type { Product } from "@/lib/products";
import { CompositionChart } from "./composition-chart";
import { IconButton } from "./icon-button";
import { useToast } from "./toast";

/** One full-height product page of the feed. */
export function ProductScreen({
  product,
  priority,
  chromeOpacity,
}: {
  product: Product;
  priority?: boolean;
  /** Fades the buttons, texts and chart while the screen zooms. */
  chromeOpacity: MotionValue<number>;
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
      <div className="absolute left-0 top-[calc(50%-21.5px)] h-[537px] w-full -translate-y-1/2">
        <Image
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          fill
          priority={priority}
          sizes="393px"
          className="pointer-events-none select-none object-cover"
          draggable={false}
        />
      </div>

      <motion.div style={{ opacity: chromeOpacity }} className="absolute inset-x-5 bottom-[39px]">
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
