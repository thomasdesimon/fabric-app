export type FabricShare = {
  label: string;
  percent: number;
};

export type Photo = {
  src: string;
  label: string;
  /** 1 shows the whole photo; higher values crop in around the point x/y (in %). */
  zoom: number;
  x: number;
  y: number;
};

export type Product = {
  id: string;
  brand: string;
  name: string;
  price: string;
  image: string;
  /** Photos of the product page, in swipe order. The first is the grid photo. */
  photos: Photo[];
  composition: FabricShare[];
};

/** Segment / legend colours, in composition order (from the Figma file). */
export const SEGMENT_COLORS = [
  "#000000",
  "rgba(0, 0, 0, 0.5)",
  "rgba(0, 0, 0, 0.2)",
  "#bfbfbf",
];

/**
 * Placeholder gallery: there is one photo per product, so the extra views are crops
 * of it. To use real photos, list them with their own `src` and `zoom: 1`.
 */
const photosFrom = (src: string, fabricY: number): Photo[] => [
  { src, label: "full look", zoom: 1, x: 50, y: 50 },
  { src, label: "collar and waist", zoom: 2, x: 50, y: 27 },
  { src, label: "fabric close-up", zoom: 4.2, x: 49, y: fabricY },
];

export const PRODUCTS: Product[] = [
  {
    id: "aritzia-connor",
    brand: "Aritzia",
    name: "The Connor Long Coat",
    price: "$375",
    image: "/products/aritzia.png",
    photos: photosFrom("/products/aritzia.png", 60),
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
    photos: photosFrom("/products/uniqlo.png", 59),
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
    photos: photosFrom("/products/cos.png", 54),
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
    photos: photosFrom("/products/quince.png", 58),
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
