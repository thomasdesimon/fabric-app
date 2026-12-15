import { SEGMENT_COLORS, type FabricShare } from "@/lib/products";

/** Stacked 4px bar + legend showing what a garment is made of. */
export function CompositionChart({ composition }: { composition: FabricShare[] }) {
  const summary = composition.map((c) => `${c.percent}% ${c.label}`).join(", ");

  return (
    <figure aria-label={`Fabric composition: ${summary}`} className="m-0">
      <div className="flex h-1 w-full" aria-hidden>
        {composition.map((c, i) => (
          <div
            key={c.label}
            className="h-full"
            style={{
              width: `${c.percent}%`,
              background: SEGMENT_COLORS[i % SEGMENT_COLORS.length],
            }}
          />
        ))}
      </div>
      {/* One line tall: a long legend wraps into the space below, so the bar and the
          text above it stay in the same place on every product. */}
      <figcaption className="mt-[13px] flex h-3 flex-wrap items-center gap-x-3 gap-y-1 whitespace-nowrap">
        {composition.map((c, i) => (
          <span key={c.label} className="flex shrink-0 items-center gap-1">
            <span
              aria-hidden
              className="size-[7px] rounded-full"
              style={{ background: SEGMENT_COLORS[i % SEGMENT_COLORS.length] }}
            />
            <span className="text-[10px] leading-3 text-black/50">
              {c.percent}% {c.label}
            </span>
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
