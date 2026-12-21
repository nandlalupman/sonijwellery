export const collections = [
  { id: "roman", name: "The Roman Edit", image: "coin", ids: [4, 2, 5] },
  {
    id: "renaissance",
    name: "Renaissance Reverie",
    image: "sketch",
    ids: [3, 0, 9],
  },
  { id: "golden", name: "The Golden Era", image: "relief", ids: [2, 5, 6] },
  {
    id: "eternal",
    name: "Eternal Classics",
    image: "portrait",
    ids: [1, 8, 7],
  },
  {
    id: "heirloom",
    name: "The Heirloom Collection",
    image: "box",
    ids: [0, 3, 7, 9],
  },
  { id: "muse", name: "Modern Muse", image: "profile", ids: [5, 4, 8] },
];
export const categories = ["Rings", "Earrings", "Bracelets", "Necklaces"];
export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number;
  variants: string[];
  provenance?: {
    age: string;
    condition: string;
    origin: string;
    record: string;
  };
};
function piece(
  id: number,
  slug: string,
  name: string,
  category: number,
  price: number,
  description: string,
): Product {
  return {
    id,
    slug,
    name,
    category: categories[category],
    description,
    price,
    variants: [
      ["48", "50", "52", "54", "56", "58", "60"],
      ["Pair"],
      ["Small", "Medium", "Large"],
      ["40 cm", "45 cm", "50 cm"],
    ][category],
  };
}
export const products = [
  piece(
    0,
    "aurelia",
    "Aurelia Ring",
    0,
    1280,
    "A champagne oval framed in light. Tiny scallops trace the centre, giving way to curling leaves along the shoulders.",
  ),
  piece(
    1,
    "fiore",
    "Fiore Drop Earrings",
    1,
    460,
    "An open fan of golden ribs falls into a single luminous ivory drop.",
  ),
  piece(
    2,
    "alloro",
    "Alloro Cuff",
    2,
    890,
    "Two sprigs of laurel meet at a sculpted knot against a finely textured ground.",
  ),
  piece(
    3,
    "rubino",
    "Rubino Ring",
    0,
    1120,
    "A wine-red centre held in an oval of bright points, flanked by sweeping acanthus leaves.",
  ),
  piece(
    4,
    "roma",
    "Roma Medallion",
    3,
    540,
    "A portrait in profile meets an ornate circular frame. Worn alone, the pendant catches light along its beaded edge.",
  ),
  piece(
    5,
    "onda",
    "Onda Hoops",
    1,
    320,
    "Rounded folds wrap each small hoop in a continuous play of light and shadow.",
  ),
  piece(
    6,
    "giardino",
    "Giardino Bangle",
    2,
    780,
    "Small pools of garden green nestle between pairs of curling leaves on a narrow golden band.",
  ),
  piece(
    7,
    "notte",
    "Notte Ring",
    0,
    1190,
    "A deep blue oval surrounded by a luminous scalloped border, inspired by the sky at dusk.",
  ),
  piece(
    8,
    "luna",
    "Luna Pendant",
    3,
    390,
    "A fluted cap and a soft ivory drop hang in balance on a fine chain.",
  ),
  piece(
    9,
    "verde",
    "Verde Earrings",
    1,
    690,
    "Three green drops sway beneath each intricate openwork fan.",
  ),
];
export const money = (n: number) =>
  new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
export const picture = (key: string | number) =>
  "/images/" +
  key +
  (["coin", "portrait", "relief", "sketch"].includes(String(key))
    ? ".avif"
    : ".webp");
export const productUrl = (p: Product) => "/products/" + p.slug;
export const collectionUrl = (id: string) => "/collections/" + id;
export const demo = "Concept imagery · Sample prices in EUR";
export type Line = { id: number; variant: string; qty: number };
export interface Commerce {
  list: (path: string, query?: string) => Product[];
  lookup: (id: number) => Product;
  subtotal: (lines: Line[]) => number;
}
export const commerce: Commerce = {
  list(path, query = "") {
    const selection =
      collections.find((c) => collectionUrl(c.id) === path)?.ids ??
      (
        {
          "/new-arrivals": [0, 1, 5, 6, 8],
          "/antique-edit": [3, 2, 4, 0, 7, 9],
        } as Record<string, number[]>
      )[path];
    const words = query.trim().toLowerCase().split(/\s+/);
    return (
      selection ? selection.map((id) => commerce.lookup(id)) : products
    ).filter((p) => {
      const haystack = [
        p.name,
        p.description,
        p.category,
        "gold",
        ...collections.filter((c) => c.ids.includes(p.id)).map((c) => c.name),
      ]
        .join(" ")
        .toLowerCase();
      return words.every((w) => haystack.includes(w));
    });
  },
  lookup(id) {
    return products.find((p) => p.id === id)!;
  },
  subtotal(lines) {
    return lines.reduce(
      (sum, l) => sum + commerce.lookup(l.id).price * l.qty,
      0,
    );
  },
};
