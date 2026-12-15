"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, X } from "lucide-react";
import { BRANDS, FABRICS, type Filters } from "@/lib/products";
import { IconButton } from "./icon-button";

type SectionId = "brands" | "fabric" | "price" | "recycled";

/** Filters screen. Static: opens and closes without animation. */
export function FiltersScreen({
  filters,
  onChange,
  onClose,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  onClose: () => void;
}) {
  const [open, setOpen] = useState<Record<SectionId, boolean>>({
    brands: true,
    fabric: true,
    price: false,
    recycled: false,
  });

  const toggle = (key: "brands" | "fabrics", value: string) => {
    const list = filters[key];
    onChange({
      ...filters,
      [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value],
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Filters"
      className="no-scrollbar absolute inset-0 z-40 overflow-y-auto bg-white"
    >
      <div className="absolute right-5 top-10">
        <IconButton icon={X} label="Close filters" variant="white" onClick={onClose} />
      </div>

      <div className="px-5 pb-10 pt-[100px]">
        <Section
          id="brands"
          title="Brands"
          open={open.brands}
          onToggle={() => setOpen((o) => ({ ...o, brands: !o.brands }))}
        >
          {BRANDS.map((b) => (
            <Option
              key={b}
              label={b}
              checked={filters.brands.includes(b)}
              onChange={() => toggle("brands", b)}
            />
          ))}
        </Section>
        <Divider />
        <Section
          id="fabric"
          title="Fabric"
          open={open.fabric}
          onToggle={() => setOpen((o) => ({ ...o, fabric: !o.fabric }))}
        >
          {FABRICS.map((f) => (
            <Option
              key={f}
              label={f}
              checked={filters.fabrics.includes(f)}
              onChange={() => toggle("fabrics", f)}
            />
          ))}
        </Section>
        <Divider />
        <Section
          id="price"
          title="Price"
          open={open.price}
          onToggle={() => setOpen((o) => ({ ...o, price: !o.price }))}
        >
          {["Under $100", "$100 – $250", "Over $250"].map((p) => (
            <Option key={p} label={p} checked={false} onChange={() => {}} />
          ))}
        </Section>
        <Divider />
        <Section
          id="recycled"
          title="Recycled"
          open={open.recycled}
          onToggle={() => setOpen((o) => ({ ...o, recycled: !o.recycled }))}
        >
          <Option label="Contains recycled fibres" checked={false} onChange={() => {}} />
        </Section>
      </div>
    </div>
  );
}

function Section({
  id,
  title,
  open,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <section>
      <h2 className="m-0">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`filter-${id}`}
          onClick={onToggle}
          className="flex h-[29px] w-full items-center justify-between text-left text-2xl font-normal text-black/50"
        >
          {title}
          <Chevron className="size-6 text-black" strokeWidth={1.5} aria-hidden />
        </button>
      </h2>
      {open && (
        <div id={`filter-${id}`} className="flex flex-col gap-4 pb-[18px] pt-5">
          {children}
        </div>
      )}
    </section>
  );
}

function Option({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex w-fit items-center gap-3 text-base text-black">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={onChange} />
      <span
        aria-hidden
        className={`flex size-6 items-center justify-center rounded peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-black ${
          checked ? "bg-black" : "border-[1.5px] border-[#707073]"
        }`}
      >
        {checked && <Check className="size-4 text-white" strokeWidth={2.5} />}
      </span>
      {label}
    </label>
  );
}

function Divider() {
  return <div className="mb-6 mt-[22px] h-px bg-black/10" />;
}
