// These edits describe the styling of the concept artwork, never composition or provenance.
export type Destination = { name: string; ids: number[]; image: string };
function edit(name: string, image: string, ...ids: number[]): Destination {
  return { name, image: "/campaign/" + image + ".webp", ids };
}
const silver = [10, 11, 12],
  rose = [13, 14],
  gold = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 15, 16, 17, 18, 19, 20, 21];
export function tone(id: number): string {
  if (silver.includes(id)) return "Silver tone";
  if (rose.includes(id)) return "Rose tone";
  if (gold.includes(id)) return "Gold tone";
  return "Unspecified";
}
export const flagship = {
  "/gifting": edit(
    "The Art of Gifting",
    "gifting",
    8,
    11,
    17,
    4,
    1,
    13,
    6,
    5,
    15,
    16,
    7,
    12,
    14,
    0,
    2,
    3,
    9,
    10,
    18,
    19,
    20,
    21,
  ),
  "/wedding": edit(
    "The Wedding Atelier",
    "wedding",
    19,
    1,
    20,
    0,
    15,
    10,
    8,
    14,
    9,
    7,
    6,
    13,
  ),
  "/antique": edit("The Antique Archives", "antique", 4, 0, 2, 3, 7, 21, 9, 6),
  "/traditional": edit(
    "Roots of Royalty",
    "traditional",
    19,
    9,
    20,
    6,
    1,
    18,
    21,
  ),
  "/everyday": edit(
    "Everyday Elegance",
    "everyday",
    5,
    8,
    12,
    14,
    16,
    11,
    13,
    17,
    10,
    15,
  ),
  "/gold": edit("The Golden Gallery", "gold", ...gold),
  "/silver": edit("The Silver Symphony", "silver", ...silver),
  "/statement": edit("After Dark", "statement", 9, 7, 18, 3, 2, 19, 20, 21),
};
export const edits = {
  "/pearl": edit("The Pearl Edit", "pearl", 8, 1),
  "/rose": edit("Rose Reverie", "rose", ...rose),
  "/modern-muse": edit("The Modern Muse", "everyday", 12, 5, 11, 18, 13, 14),
  "/festive": edit(
    "The Festive Edit",
    "traditional",
    20,
    9,
    3,
    1,
    19,
    6,
    17,
    21,
  ),
  "/men": edit("The Men’s Edit", "men", 10, 12, 4, 15, 21, 2),
  "/unisex": edit("Unisex Jewellery", "men", 12, 10, 15, 4, 11, 5, 2),
  "/new-arrivals": edit(
    "New Arrivals",
    "gold",
    0,
    1,
    5,
    6,
    8,
    10,
    13,
    17,
    19,
    21,
  ),
  "/most-loved": edit("Most Loved", "pearl", 1, 4, 7, 9, 11, 14, 17),
  "/lookbook": edit(
    "The Lookbook",
    "bridal",
    19,
    20,
    1,
    0,
    9,
    11,
    5,
    3,
    4,
    2,
    7,
    18,
  ),
};
export const types = {
  "/type/rings": edit("Rings", "gold", 0, 3, 7, 10, 13, 15),
  "/type/necklaces": edit("Necklaces", "traditional", 19, 18, 4, 8),
  "/type/earrings": edit("Earrings", "statement", 1, 9, 5, 11, 14),
  "/type/bracelets": edit("Bracelets", "everyday", 2, 6, 12, 20),
  "/type/bangles": edit("Bangles", "traditional", 20, 6),
  "/type/pendants": edit("Pendants", "pearl", 8, 4),
  "/type/sets": edit("Jewellery Sets", "bridal", 19, 9, 20, 8, 1, 10, 15),
  "/type/anklets": edit("Anklets", "everyday", 16),
  "/type/charms": edit("Charms", "gifting", 17),
  "/type/engagement-rings": edit("Engagement rings", "wedding", 0, 3, 7),
  "/type/wedding-bands": edit("Wedding bands", "wedding", 15, 10, 13),
  "/type/studs": edit("Stud earrings", "rose", 14),
  "/type/hoops": edit("Hoop earrings", "silver", 11, 5),
  "/type/drops": edit("Drop earrings", "pearl", 1, 9),
  "/type/statement-earrings": edit("Statement earrings", "statement", 9, 1),
  "/type/chokers": edit("Chokers", "gold", 18),
  "/type/brooches": edit("Brooches", "antique", 21),
};
export const occasions = {
  "/occasion/wedding": edit("Wedding", "wedding", 15, 10, 19, 9, 1, 20),
  "/occasion/engagement": edit("Engagement", "bridal", 0, 7, 3, 1),
  "/occasion/anniversary": edit(
    "Anniversary",
    "wedding",
    13,
    14,
    8,
    0,
    1,
    15,
    10,
  ),
  "/occasion/birthday": edit("Birthday", "gifting", 17, 11, 5, 14, 7),
  "/occasion/valentines-day": edit("Valentine’s Day", "rose", 13, 14, 3, 17, 8),
  "/occasion/mothers-day": edit("Mother’s Day", "pearl", 1, 8, 6, 17, 2, 21),
  "/occasion/festive": edit(
    "Festive occasions",
    "traditional",
    19,
    9,
    20,
    3,
    6,
    1,
    21,
  ),
  "/occasion/diwali": edit("Diwali", "traditional", 20, 6, 9, 19, 17, 1),
  "/occasion/graduation": edit("Graduation", "gifting", 17, 4, 10, 14, 5, 12),
  "/occasion/everyday": edit(
    "Everyday wear",
    "everyday",
    14,
    5,
    11,
    12,
    13,
    8,
    16,
  ),
  "/occasion/office": edit("Office wear", "silver", 12, 14, 11, 5, 10, 15),
  "/occasion/evening": edit("Evening wear", "statement", 9, 7, 18, 2, 1, 21),
  "/occasion/party": edit("Party wear", "statement", 18, 3, 9, 6, 20, 16),
  "/occasion/self-gifting": edit(
    "Self-gifting",
    "gifting",
    11,
    4,
    6,
    13,
    16,
    2,
  ),
  "/occasion/celebrations": edit(
    "Special celebrations",
    "bridal",
    1,
    9,
    3,
    20,
    18,
    6,
  ),
};
export const styles = {
  "/style/italian": edit("Italian-inspired", "gold", 4, 2, 5, 0, 3, 7),
  "/style/antique": edit("Antique-inspired", "antique", 4, 0, 3, 2, 7, 9, 21),
  "/style/vintage": edit("Vintage-inspired", "antique", 0, 3, 7, 1, 8, 21),
  "/style/traditional": edit("Traditional", "traditional", 19, 20, 9, 6),
  "/style/heritage": edit(
    "Heritage-inspired",
    "traditional",
    2,
    4,
    19,
    20,
    6,
    21,
  ),
  "/style/minimalist": edit("Minimalist", "silver", 10, 11, 12, 13, 14, 15),
  "/style/contemporary": edit("Contemporary", "everyday", 5, 11, 12, 14, 18),
  "/style/statement": edit("Statement", "statement", 9, 18, 7, 2, 19),
  "/style/classic": edit("Classic", "pearl", 1, 8, 0, 10, 15),
  "/style/romantic": edit("Romantic", "rose", 14, 13, 3, 17, 8),
  "/style/sculptural": edit("Sculptural", "gold", 5, 2, 12, 18),
  "/style/floral": edit("Floral", "traditional", 17, 2, 6, 0),
  "/style/bohemian": edit("Bohemian", "everyday", 4, 16, 9, 17),
  "/style/layered": edit(
    "Layering essentials",
    "everyday",
    8,
    4,
    18,
    13,
    15,
    6,
    20,
  ),
};
export const finishes = {
  "/finish/gold": edit("Gold tone", "gold", ...gold),
  "/finish/silver": edit("Silver tone", "silver", ...silver),
  "/finish/rose": edit("Rose tone", "rose", ...rose),
  "/finish/pearl": edit("Pearl effect", "pearl", 1, 8),
  "/finish/jewel": edit("Jewel tones", "statement", 3, 6, 7, 9),
};
export const destinations: Record<string, Destination> = {
  ...flagship,
  ...edits,
  ...types,
  ...occasions,
  ...styles,
  ...finishes,
};
export const pathsFor = (id: number) =>
  Object.entries(destinations).filter(([, d]) => d.ids.includes(id));
export const normalize = (s: string) =>
  s.toLowerCase().replace(/['’]/g, "").replace(/[-&]/g, " ").trim();
export function suggestions(query: string) {
  const queryWords = normalize(query).split(/\s+/);
  return Object.entries(destinations)
    .filter(([path, d]) =>
      queryWords.every((w) => normalize(path + " " + d.name).includes(w)),
    )
    .slice(0, 4);
}
export function companions(id: number) {
  const matches = new Map<number, number>();
  for (const [path, { ids }] of pathsFor(id)) {
    if (
      ["/gifting", "/lookbook", "/new-arrivals", "/most-loved"].includes(path)
    )
      continue;
    const weight = path.startsWith("/style/")
      ? 3
      : path.startsWith("/occasion/")
        ? 1
        : 2;
    for (const other of ids)
      if (other !== id) matches.set(other, (matches.get(other) || 0) + weight);
  }
  return [...matches].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}
