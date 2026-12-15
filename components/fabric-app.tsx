"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { LayoutGrid, ListFilter, MoveDiagonal2 } from "lucide-react";
import { applyFilters, DEFAULT_FILTERS, PRODUCTS, type Filters } from "@/lib/products";
import { FilterToggle } from "./filter-toggle";
import { FiltersScreen } from "./filters-screen";
import { IconButton } from "./icon-button";
import {
  clipAt,
  gridFilterAt,
  gridScaleAt,
  transformAt,
  zoomTransition,
  type TileRect,
  type ZoomGeometry,
} from "./motion-config";
import { ProductGrid, type GridTile } from "./product-grid";
import { ProductScreen } from "./product-screen";
import { SwipeHint } from "./swipe-hint";
import { currentPage, galleryOf, pageTo, useMouseSwipe } from "./swipe-paging";
import { ToastProvider } from "./toast";

export function FabricApp() {
  const reduce = useReducedMotion() ?? false;

  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Which screen's filter button the morphing toggle stands in for. It stays set
  // until the X has turned back into the filter icon, then the real button returns.
  const [filterOrigin, setFilterOrigin] = useState<"feed" | "grid" | null>(null);
  const openFilters = (origin: "feed" | "grid") => {
    setFilterOrigin(origin);
    setFiltersOpen(true);
  };
  const [feedOpen, setFeedOpen] = useState(true);
  const [index, setIndex] = useState(0);
  const lastTile = useRef<number | null>(null);
  const busy = useRef(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const gridScrollRef = useRef<HTMLDivElement>(null);
  const feedScrollRef = useRef<HTMLDivElement>(null);

  // One value drives the whole zoom: 0 = cropped to the grid card, 1 = full screen.
  const progress = useMotionValue(1);
  const geometry = useRef<ZoomGeometry>({ rect: null, screenW: 393, screenH: 852 });
  const clipPath = useTransform(progress, (p) => clipAt(geometry.current, p));
  const zoomX = useTransform(progress, (p) => transformAt(geometry.current, p).x);
  const zoomY = useTransform(progress, (p) => transformAt(geometry.current, p).y);
  const zoomScale = useTransform(progress, (p) => transformAt(geometry.current, p).scale);
  const gridScale = useTransform(progress, gridScaleAt);
  const gridFilter = useTransform(progress, gridFilterAt);
  const feedOpacity = useMotionValue(1);
  const chromeOpacity = useMotionValue(1);
  const [feedVisible, setFeedVisible] = useState(true);

  const products = useMemo(() => applyFilters(PRODUCTS, filters), [filters]);
  // The Figma grid shows each product twice (8 cards for 4 coats).
  const tiles: GridTile[] = useMemo(
    () =>
      [0, 1].flatMap((round) =>
        products.map((product, productIndex) => ({
          key: `${product.id}-${round}`,
          product,
          productIndex,
        })),
      ),
    [products],
  );

  // Keep the feed position valid when filters shrink the list.
  useEffect(() => {
    if (index >= products.length) {
      setIndex(0);
      feedScrollRef.current?.scrollTo({ top: 0 });
    }
  }, [products.length, index]);

  // Vertical swipes change product, horizontal swipes change photo.
  const swipe = useMouseSwipe(reduce);
  const [swiped, setSwiped] = useState({ product: false, photo: false });
  const galleryAt = (i: number) =>
    galleryOf(feedScrollRef.current?.querySelectorAll("section")[i]);

  // Arrow keys follow the same two directions.
  useEffect(() => {
    if (!feedOpen || filtersOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const feed = feedScrollRef.current;
      if (!feed || busy.current || e.metaKey || e.ctrlKey || e.altKey) return;
      const step = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        pageTo(feed, "y", currentPage(feed, "y") + step, reduce);
      } else {
        const gallery = galleryOf(feed.querySelectorAll("section")[index]);
        if (gallery) pageTo(gallery, "x", currentPage(gallery, "x") + step, reduce);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [feedOpen, filtersOpen, index, reduce]);

  const screenSize = () => {
    const el = rootRef.current!;
    return { w: el.offsetWidth, h: el.offsetHeight };
  };

  /** Position of a grid card in screen coordinates; scrolls it into view first. */
  const measureTile = (tileIndex: number): TileRect | null => {
    const scroller = gridScrollRef.current;
    const tile = scroller?.querySelector<HTMLElement>(`[data-tile="${tileIndex}"]`);
    if (!scroller || !tile) return null;
    const top = tile.offsetTop;
    const h = tile.offsetHeight;
    const visibleTop = top - scroller.scrollTop;
    if (visibleTop < 90 || visibleTop + h > scroller.clientHeight) {
      scroller.scrollTop = top - (scroller.clientHeight - h) / 2;
    }
    return { x: tile.offsetLeft, y: top - scroller.scrollTop, w: tile.offsetWidth, h };
  };

  const tileForProduct = (productIndex: number) => {
    const last = lastTile.current;
    if (last !== null && tiles[last]?.productIndex === productIndex) return last;
    return tiles.findIndex((t) => t.productIndex === productIndex);
  };

  /** Grid → product: the card's photo zooms out to fill the whole screen. */
  const openFromTile = async (tileIndex: number) => {
    if (busy.current || !tiles[tileIndex]) return;
    busy.current = true;
    lastTile.current = tileIndex;
    const productIndex = tiles[tileIndex].productIndex;

    // Jump the feed to the tapped product while it is still hidden.
    const feed = feedScrollRef.current!;
    feed.scrollTo({ top: productIndex * feed.clientHeight, behavior: "instant" });
    galleryAt(productIndex)?.scrollTo({ left: 0, behavior: "instant" });
    setIndex(productIndex);

    const { w, h } = screenSize();
    const rect = reduce ? null : measureTile(tileIndex);
    geometry.current = { rect, screenW: w, screenH: h };
    chromeOpacity.set(0);
    setFeedVisible(true);
    setFeedOpen(true);

    if (rect) {
      progress.set(0);
      feedOpacity.set(1);
      animate(chromeOpacity, 1, { duration: 0.25, delay: 0.24 });
      await animate(progress, 1, zoomTransition);
    } else {
      progress.set(1);
      chromeOpacity.set(1);
      feedOpacity.set(0);
      await animate(feedOpacity, 1, { duration: 0.2 });
    }
    busy.current = false;
  };

  /** Product → grid: the screen shrinks back into its card. */
  const closeToGrid = async () => {
    if (busy.current) return;
    busy.current = true;
    setFeedOpen(false);
    // The card shows the first photo, so return to it while zooming out.
    const gallery = galleryAt(index);
    if (gallery && gallery.scrollLeft > 0) pageTo(gallery, "x", 0, reduce);
    const tileIndex = tileForProduct(index);
    lastTile.current = tileIndex;
    const { w, h } = screenSize();
    const rect = !reduce && tileIndex >= 0 ? measureTile(tileIndex) : null;
    geometry.current = { rect, screenW: w, screenH: h };

    animate(chromeOpacity, 0, { duration: 0.12 });
    if (rect) {
      await animate(progress, 0, zoomTransition);
    } else {
      await animate(feedOpacity, 0, { duration: 0.2 });
      progress.set(0);
    }
    setFeedVisible(false);
    busy.current = false;
  };

  const onFeedScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const i = Math.round(el.scrollTop / el.clientHeight);
    if (i === index) return;
    setIndex(i);
    if (feedOpen && !busy.current) setSwiped((s) => ({ ...s, product: true }));
  };

  return (
    <div ref={rootRef} className="absolute inset-0 overflow-hidden bg-[#f2f2f2]">
      <ToastProvider>
      {/* Grid screen (always mounted underneath the feed) */}
      <motion.div
        className="absolute inset-0 origin-center bg-[#f2f2f2]"
        style={reduce ? undefined : { scale: gridScale, filter: gridFilter }}
        aria-hidden={feedOpen}
        inert={feedOpen}
      >
        <ProductGrid ref={gridScrollRef} tiles={tiles} onOpen={openFromTile} />
        {tiles.length === 0 && <EmptyState />}
        <div className="absolute inset-x-5 top-10 flex justify-between">
          <IconButton
            icon={MoveDiagonal2}
            label="Back to feed"
            variant="white"
            onClick={() => {
              const t = tileForProduct(Math.min(index, products.length - 1));
              if (t >= 0) openFromTile(t);
            }}
          />
          <IconButton
            icon={ListFilter}
            label="Filters"
            variant="white"
            className={filterOrigin ? "invisible" : ""}
            onClick={() => openFilters("grid")}
          />
        </div>
      </motion.div>

      {/* Feed: vertically paged product screens */}
      <motion.div
        className="absolute inset-0 z-10"
        style={{
          clipPath,
          opacity: feedOpacity,
          visibility: feedVisible ? "visible" : "hidden",
          pointerEvents: feedOpen ? "auto" : "none",
        }}
        aria-hidden={!feedOpen}
        inert={!feedOpen}
      >
        <motion.div
          className="absolute inset-0 origin-center bg-white"
          style={{ x: zoomX, y: zoomY, scale: zoomScale }}
        >
          <div
            ref={feedScrollRef}
            onScroll={onFeedScroll}
            {...swipe}
            className="no-scrollbar h-full select-none snap-y snap-mandatory overflow-y-auto overscroll-contain"
          >
            {products.map((p, i) => (
              <ProductScreen
                key={p.id}
                product={p}
                priority={i === 0}
                chromeOpacity={chromeOpacity}
                onPhotoSwipe={() =>
                  setSwiped((s) => (s.photo ? s : { ...s, photo: true }))
                }
              />
            ))}
            {products.length === 0 && <EmptyState />}
          </div>

          <motion.div
            style={{ opacity: chromeOpacity }}
            className="pointer-events-none absolute inset-0"
          >
            <SwipeHint
              products={!swiped.product && products.length > 1}
              photos={!swiped.photo && products.length > 0}
            />
          </motion.div>

          <motion.div
            style={{ opacity: chromeOpacity }}
            className="absolute inset-x-5 top-10 flex justify-between"
          >
            <IconButton icon={LayoutGrid} label="Show grid" onClick={closeToGrid} />
            <IconButton
              icon={ListFilter}
              label="Filters"
              className={filterOrigin ? "invisible" : ""}
              onClick={() => openFilters("feed")}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Filters: static screen, no transition */}
      {filtersOpen && <FiltersScreen filters={filters} onChange={setFilters} />}

      {/* The filter button sits above the filters screen and morphs into its close button. */}
      {filterOrigin && (
        <div className="absolute right-5 top-10 z-50">
          <FilterToggle
            open={filtersOpen}
            variant={filterOrigin === "grid" ? "white" : "tint"}
            onClick={() => setFiltersOpen((o) => !o)}
            onClosed={() => setFilterOrigin(null)}
          />
        </div>
      )}
      </ToastProvider>
    </div>
  );
}

function EmptyState() {
  return (
    <p className="absolute inset-0 flex items-center justify-center px-10 text-center text-[15px] text-black/50">
      No products match your filters.
    </p>
  );
}
