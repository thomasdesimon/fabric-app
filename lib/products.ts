export type FabricShare = {
  label: string;
  percent: number;
};

export type Product = {
  id: string;
  brand: string;
  name: string;
  price: string;
  image: string;
  composition: FabricShare[];
};

/** Segment / legend colours, in composition order (from the Figma file). */
export const SEGMENT_COLORS = [
  "#000000",
  "rgba(0, 0, 0, 0.5)",
  "rgba(0, 0, 0, 0.2)",
  "#bfbfbf",
];

export const PRODUCTS: Product[] = [
  {
    id: "aritzia-connor",
    brand: "Aritzia",
    name: "The Connor Long Coat",
    price: "$375",
    image: "/products/aritzia.png",
    composition: [
      { label: "wool", percent: 73 },
      { label: "polyamide", percent: 22 },
      { label: "recycled cashmere", percent: 5 },
    ],
  },
  {
    id: "uniqlo-relaxed",
    brand: "Uniqlo",
    name: "Wool Blend Relaxed Long Coat",
    price: "$99.90",
    image: "/products/uniqlo.png",
    composition: [
      { label: "wool", percent: 33 },
      { label: "recycled polyester", percent: 30 },
      { label: "polyamide", percent: 20 },
      { label: "polyester", percent: 17 },
    ],
  },
  {
    id: "cos-herringbone",
    brand: "COS",
    name: "Tailored Herringbone Wool Coat",
    price: "$350",
    image: "/products/cos.png",
    composition: [
      { label: "recycled wool", percent: 62 },
      { label: "polyester", percent: 28 },
      { label: "polyamide", percent: 7 },
      { label: "acrylic", percent: 3 },
    ],
  },
  {
    id: "quince-belted",
    brand: "Quince",
    name: "Italian Wool Belted Point Collar Coat",
    price: "$189.90",
    image: "/products/quince.png",
    composition: [
      { label: "Italian wool", percent: 80 },
      { label: "nylon", percent: 20 },
    ],
  },
];

export const BRANDS = ["Aritzia", "COS", "Quince", "Uniqlo"];
export const FABRICS = ["Wool", "Cotton", "Linen", "Polyester", "Polyamide"];

export type Filters = { brands: string[]; fabrics: string[] };

export const DEFAULT_FILTERS: Filters = { brands: [], fabrics: ["Wool"] };

export function applyFilters(products: Product[], filters: Filters) {
  return products.filter((p) => {
    const brandOk =
      filters.brands.length === 0 || filters.brands.includes(p.brand);
    const fabricOk =
      filters.fabrics.length === 0 ||
      filters.fabrics.some((f) =>
        p.composition.some((c) =>
          c.label.toLowerCase().includes(f.toLowerCase()),
        ),
      );
    return brandOk && fabricOk;
  });
}
