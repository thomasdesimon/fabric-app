"use client";

import { forwardRef } from "react";
import Image from "next/image";
import type { Product } from "@/lib/products";

export type GridTile = { key: string; product: Product; productIndex: number };

/** Two-column grid of product cards (grid screen in the Figma file). */
export const ProductGrid = forwardRef<
  HTMLDivElement,
  { tiles: GridTile[]; onOpen: (tileIndex: number) => void }
>(function ProductGrid({ tiles, onOpen }, ref) {
  return (
    <div
      ref={ref}
      className="no-scrollbar relative h-full overflow-y-auto px-5 pb-5 pt-[100px]"
    >
      <ul className="grid grid-cols-2 gap-[5px]">
        {tiles.map((t, i) => (
          <li key={t.key}>
            <button
              type="button"
              data-tile={i}
              onClick={() => onOpen(i)}
              aria-label={`Open ${t.product.brand} ${t.product.name}`}
              className="flex aspect-[174/232] w-full items-center justify-center rounded-lg bg-white transition-transform duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-black"
            >
              <span className="relative aspect-[130/178] w-[74.7%]">
                <Image
                  src={t.product.image}
                  alt=""
                  fill
                  sizes="130px"
                  className="pointer-events-none select-none object-cover"
                  draggable={false}
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
});
