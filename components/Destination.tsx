import { Folio } from "./Folio";
import Link from "next/link";
import {
  destinations,
  occasions,
  styles,
  types,
  edits,
  finishes,
} from "@/lib/discovery";
import { demo } from "@/lib/catalogue";
import { Atelier, Orbit } from "./Experience";
import { Catalogue } from "./Shop";
import { Entrance, Portals } from "./Portals";
import { Gifting } from "./Gifting";
import { Wedding, Traditional, Everyday, Lookbook } from "./Occasions";
import { Rail, Inspect, TypeHero, Surface, SalonIntro } from "./Exhibition";

export function Directory() {
  return (
    <>
      <Portals />
      <nav className="directory" aria-label="Shop by theme">
        {Object.entries({
          Jewellery: types,
          Occasion: occasions,
          Style: styles,
          Finish: finishes,
          Edits: edits,
        }).map(([name, data]) => (
          <div key={name}>
            <h3>{name}</h3>
            {Object.entries(data).map(([href, room]) => (
              <Link key={href} href={href} prefetch={false}>
                {room.name}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <Orbit />
      <h2 className="my-12">
        Signature <em>collections</em>
      </h2>
    </>
  );
}
const highlights: Record<string, [string, string, string]> = {
  "/antique": [
    "Treasures",
    "Beyond Time.",
    "A study of leaves, cameos and beaded borders. Explore contemporary concepts inspired by antique ornament.",
  ],
  "/gold": [
    "The Warmth",
    "of Forever.",
    "Curved surfaces catch the last light of day. Explore the collection by gold tone, from a fine chain to a sculptural cuff.",
  ],
  "/silver": [
    "A Different Kind",
    "of Brilliance.",
    "Cool reflections and generous curves give these silver-tone designs their quiet presence.",
  ],
  "/statement": [
    "Made to Be",
    "Remembered.",
    "Dark velvet, saturated colour and a glint of light. Choose a single focal point for the evening.",
  ],
  "/pearl": [
    "The Pearl",
    "Edit",
    "Ivory drops, framed by delicate gold tones. A study of the soft light and rounded shapes of pearls.",
  ],
  "/rose": [
    "Rose",
    "Reverie",
    "A brushed blush of colour, a petal and a curve. Two rose-tone designs to wear together.",
  ],
  "/modern-muse": [
    "The Modern",
    "Muse",
    "An open cuff and an uninterrupted line of light. Discover silhouettes shaped by negative space.",
  ],
  "/festive": [
    "The Festive",
    "Edit",
    "Wear a pair of carved bangles beside a rich silk sleeve. Pick up the colour of the embroidery in a drop earring.",
  ],
  "/men": [
    "The Men’s",
    "Edit",
    "Quiet bands, architectural cuffs and a brooch for the lapel. A study in proportion and tailoring.",
  ],
  "/unisex": [
    "Forms to",
    "Share",
    "A versatile selection of bands, hoops and sculptural forms. Choose by shape and individual style.",
  ],
  "/most-loved": [
    "Most",
    "Loved",
    "An editorial selection of favourite forms, chosen for their details. No sales rankings are used.",
  ],
  "/new-arrivals": [
    "New",
    "Arrivals",
    "The newest studies in the concept collection, from sculpted silver tones to the intricate lines of a bridal necklace.",
  ],
};
const dedicated: Record<string, React.ComponentType> = {
  "/gifting": Gifting,
  "/wedding": Wedding,
  "/traditional": Traditional,
  "/everyday": Everyday,
  "/lookbook": Lookbook,
};
export function Destination({ path }: { path: string }) {
  const Special = dedicated[path];
  const room = destinations[path];
  const [first, last, story] = highlights[path] ?? [room.name, "", ""];
  const metal = path === "/gold" || path === "/silver";
  const inspection = path === "/antique" || path === "/type/rings";
  const feature = path === "/statement" || path === "/antique";
  return (
    <>
      <Entrance path={path} />
      {Special ? (
        <>
          <Special />
          <Folio path={path} />
        </>
      ) : (
        <div className={"destination salon-" + path.slice(1).replace("/", "-")}>
          {path.startsWith("/type/") ? (
            <TypeHero path={path} />
          ) : (
            <SalonIntro path={path} first={first} last={last} story={story} />
          )}
          {feature && <Rail path={path} />}
          {inspection && <Inspect path={path} />}
          {metal && <Surface silver={path === "/silver"} />}
          <section className="section inventory" id="pieces">
            <div className="sectionTitle">
              <div>
                <h2>
                  {first === room.name
                    ? "Explore the edit"
                    : "Shop the collection"}
                </h2>
                <p className="note">
                  {demo} · Colours describe appearance only
                </p>
              </div>
              <Link className="line" href="/jewellery">
                All jewellery
              </Link>
            </div>
            <Catalogue path={path} />
          </section>
          <Folio path={path} />
          {metal && <Atelier initial={path === "/silver" ? 3 : 1} />}
          <nav className="nextRoom">
            <Link className="line" href="/collections">
              All collections
            </Link>
            <Link className="line" href="/lookbook">
              Shop the lookbook
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
