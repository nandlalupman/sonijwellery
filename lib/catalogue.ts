import { destinations, normalize, pathsFor, tone } from "./discovery";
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
export const categories = [
  "Rings",
  "Earrings",
  "Bracelets",
  "Necklaces",
  "Bands",
  "Anklets",
  "Charms",
  "Brooches",
];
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
      ["48", "50", "52", "54", "56", "58", "60", "62", "64"],
      ["22 cm", "24 cm", "26 cm"],
      ["One size"],
      ["One size"],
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
  piece(
    10,
    "argento",
    "Argento Band",
    4,
    360,
    "A cool, continuous line with a rounded edge. Wear it beside a warmer band for a subtle change of tone.",
  ),
  piece(
    11,
    "brezza",
    "Brezza Hoops",
    1,
    240,
    "Cool-toned arcs curve around the ear. The simplest partner for a crisp shirt or a softly draped collar.",
  ),
  piece(
    12,
    "neve",
    "Neve Cuff",
    2,
    420,
    "A sculpted sweep of silver tone. Turn the cuff slightly to follow the changing reflections.",
  ),
  piece(
    13,
    "alba",
    "Alba Band",
    4,
    380,
    "A warm blush of colour follows the curve of the finger, soft against a cooler band.",
  ),
  piece(
    14,
    "rugiada",
    "Rugiada Studs",
    1,
    210,
    "A pair of quiet rose-toned accents, scaled to sit close to the ear.",
  ),
  piece(
    15,
    "sole",
    "Sole Band",
    4,
    440,
    "A single golden circle. Its clean outline pairs easily with the ornate shoulder of a statement ring.",
  ),
  piece(
    16,
    "riva",
    "Riva Anklet",
    5,
    260,
    "A fine golden line catches the light just above the ankle. Leave a little space for movement.",
  ),
  piece(
    17,
    "petalo",
    "Petalo Charm",
    6,
    160,
    "A flower in miniature, drawn in warm golden curves. The charm is presented on its own.",
  ),
  piece(
    18,
    "luce",
    "Luce Choker",
    3,
    710,
    "A luminous collar frames the neckline in a single, deliberate gesture.",
  ),
  piece(
    19,
    "mahal",
    "Mahal Bridal Necklace",
    3,
    1480,
    "A ceremonial necklace with a richly articulated silhouette. Try it with the Verde earrings for a bolder bridal composition.",
  ),
  piece(
    20,
    "diya",
    "Diya Bangles",
    2,
    840,
    "A coordinated set of traditional bangles. Repeated golden edges bring rhythm to the wrist.",
  ),
  piece(
    21,
    "fregio",
    "Fregio Brooch",
    7,
    470,
    "A small golden ornament with a sculptural outline. Place it high on a lapel or near the fold of a scarf.",
  ),
];
products[18].variants = ["32 cm", "34 cm", "36 cm"];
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
export type Gift = {
  box: string;
  ribbon: string;
  message: string;
  wrap: boolean;
  receipt: boolean;
  charge: number;
  group: string;
};
export type Line = { id: number; variant: string; qty: number; gift?: Gift };
export interface Commerce {
  list: (path: string, query?: string) => Product[];
  lookup: (id: number) => Product;
  subtotal: (lines: Line[]) => number;
}
export const commerce: Commerce = {
  list(path, query = "") {
    const selection =
      destinations[path]?.ids ??
      collections.find((c) => collectionUrl(c.id) === path)?.ids ??
      (
        {
          "/antique-edit": [3, 2, 4, 0, 7, 9],
        } as Record<string, number[]>
      )[path];
    const words = normalize(query)
      .split(/\s+/)
      .filter(
        (w) => w && !["for", "the", "jewellery", "jewelry", "and"].includes(w),
      );
    return (
      selection ? selection.map((id) => commerce.lookup(id)) : products
    ).filter((p) => {
      if (!words.length) return true;
      const haystack = normalize(
        [
          p.name,
          p.description,
          p.category,
          tone(p.id),
          ...pathsFor(p.id).map(
            ([path, d]) => d.name + " " + path.split("/").at(-1),
          ),
          ...(tone(p.id) === "Rose tone" ? ["rose gold tone"] : []),
          ...collections.filter((c) => c.ids.includes(p.id)).map((c) => c.name),
        ].join(" "),
      );
      return words.every((w) => haystack.includes(w));
    });
  },
  lookup(id) {
    return products.find((p) => p.id === id)!;
  },
  subtotal(lines) {
    return lines.reduce(
      (sum, l) =>
        sum + (commerce.lookup(l.id).price + (l.gift?.charge ?? 0)) * l.qty,
      0,
    );
  },
};
