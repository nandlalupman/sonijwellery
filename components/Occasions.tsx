"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Plus, ChevronDown } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { commerce, demo, money, picture } from "@/lib/catalogue";
import { useShop } from "@/lib/store";
import { motionOK, tempo, ease } from "@/lib/motion";
import { Catalogue } from "./Shop";

gsap.registerPlugin(ScrollTrigger);
const photo = (name: string) => "/campaign/" + name + ".webp";
const cutout = (id: number) => picture(id === 0 ? "0-sm" : id);
const quick = (id: number) => useShop.getState().show(id);

type Setting = {
  name: string;
  image: string;
  title: string;
  note: string;
  points: [number, number, number][];
};
const looks: Setting[] = [
  {
    name: "Wedding",
    image: "bridal",
    title: "A promise in ivory",
    note: "A veil of ivory leaves room for a necklace with presence. Carry its colour through to the wrist.",
    points: [
      [19, 53, 23],
      [1, 41, 13],
      [20, 43, 40],
      [0, 57, 47],
    ],
  },
  {
    name: "Traditional",
    image: "traditional",
    title: "An ornamental line",
    note: "Follow the edge of a drape with a curved necklace and a pair of openwork drops.",
    points: [
      [19, 49, 76],
      [9, 67, 42],
      [20, 24, 66],
    ],
  },
  {
    name: "Everyday",
    image: "everyday",
    title: "The lightest touch",
    note: "Pair a neat hoop with a single pendant. Leave the collar open so the curve of the chain sits against the skin.",
    points: [
      [5, 35, 36],
      [8, 62, 84],
    ],
  },
  {
    name: "Evening",
    image: "statement",
    title: "The midnight hour",
    note: "A dark neckline draws the eye to the face. Leave a little space around an earring with movement.",
    points: [
      [9, 24, 51],
      [3, 83, 37],
    ],
  },
  {
    name: "Antique-inspired",
    image: "antique",
    title: "In sculpted relief",
    note: "Follow the scalloped edge of the oval down to the flowers on each shoulder. Wear this deep blue alone against a dark sleeve.",
    points: [[7, 64, 49]],
  },
  {
    name: "Seasonal",
    image: "festive",
    title: "At candlelight",
    note: "Choose luminous drops for the evening. A band of green and gold at the wrist picks up the embroidery of a sleeve.",
    points: [
      [1, 69, 34],
      [6, 57, 89],
    ],
  },
  {
    name: "Gold",
    image: "gold",
    title: "In the afternoon sun",
    note: "Let a pair of ribbed hoops catch the light against a simple linen collar.",
    points: [[5, 51, 50]],
  },
  {
    name: "Silver",
    image: "silver",
    title: "A curve of light",
    note: "The wide, fluid edge of a silver-toned cuff sits beautifully against a crisp sleeve.",
    points: [[12, 53, 57]],
  },
];

function DetailsStrip({ ids }: { ids: number[] }) {
  return (
    <div className="ocStrip">
      {ids.map((id) => (
        <button
          key={id}
          onClick={() => quick(id)}
          aria-label={"Preview " + commerce.lookup(id).name}
        >
          <img
            width={100}
            height={100}
            src={cutout(id)}
            alt=""
            loading="lazy"
          />
          <Plus size={13} />
        </button>
      ))}
    </div>
  );
}

function Magazine({
  options,
  compact = false,
  cover = false,
}: {
  options: Setting[];
  compact?: boolean;
  cover?: boolean;
}) {
  const [current, choose] = useState(0);
  const [shopping, shop] = useState(false);
  const story = options[current];
  const touch = useRef<[number, number]>([0, 0]);
  const order = useRef<HTMLDivElement>(null);
  const travel = (i: number) => {
    choose((i + options.length) % options.length);
    shop(false);
  };
  const ids = story.points.map(([id]) => id);
  const Heading = cover ? "h1" : "h2";
  const reduce = useReducedMotion();
  return (
    <section
      className={
        "ocMagazine" + (compact ? " ocCompact" : "") + (cover ? " ocCover" : "")
      }
      aria-label="Shoppable looks"
    >
      <div className="ocHeading">
        <Heading>
          {cover ? "The " : "Shop the "}
          <em>{cover ? "Lookbook" : "Look"}</em>
        </Heading>
        {!cover && (
          <Link className="line" href="/lookbook">
            Full lookbook <ArrowRight size={16} />
          </Link>
        )}
      </div>
      {options.length > 1 && (
        <nav className="ocTopics" aria-label="Lookbook chapters">
          {options.map((look, i) => (
            <button
              key={look.name}
              aria-pressed={current === i}
              onClick={() => travel(i)}
            >
              {look.name}
            </button>
          ))}
        </nav>
      )}
      <div className="ocSpread">
        <div
          className="ocPortrait"
          onTouchStart={(e) => {
            touch.current = [e.touches[0].clientX, e.touches[0].clientY];
          }}
          onTouchEnd={(e) => {
            const dx = touch.current[0] - e.changedTouches[0].clientX,
              dy = touch.current[1] - e.changedTouches[0].clientY;
            // Chrome may suppress the compatibility click after a horizontal swipe.
            const point = (e.target as Element).closest<HTMLButtonElement>(
              ".ocPoint",
            );
            if (point && Math.hypot(dx, dy) < 10) {
              point.click();
              return;
            }
            if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy))
              travel(current + (dx > 0 ? 1 : -1));
          }}
        >
          <motion.img
            key={story.image}
            initial={reduce ? false : { scale: 1.07 }}
            animate={{ scale: 1 }}
            transition={{ duration: tempo.photo, ease }}
            width={720}
            height={720}
            loading={cover ? "eager" : "lazy"}
            src={photo(story.image)}
            alt={story.title + " · " + story.name + " concept styling"}
          />
          {story.points.map(([id, x, y]) => (
            <button
              className="ocPoint"
              data-piece={id}
              key={story.name + id}
              style={{ left: x + "%", top: y + "%" }}
              onClick={() => quick(id)}
              aria-label={"Preview " + commerce.lookup(id).name}
            >
              <Plus size={18} />
            </button>
          ))}
        </div>
        <div className="ocCaption" aria-live="polite">
          <div className="micro">
            {story.name}　/　0{current + 1}
          </div>
          <h3 key={story.name}>{story.title}</h3>
          <p>{story.note}</p>
          <div className="ocItems">
            {story.points.map(([id]) => {
              const p = commerce.lookup(id);
              return (
                <button data-piece={id} key={id} onClick={() => quick(id)}>
                  <img
                    alt=""
                    loading="lazy"
                    width={52}
                    height={52}
                    src={cutout(id)}
                  />
                  <span>{p.name}</span>
                  <span>{money(p.price)}</span>
                  <Plus size={15} />
                </button>
              );
            })}
          </div>
          <small>Inspired pairings · Concept imagery and sample prices</small>
          <div className="ocButtons">
            <button
              className="btn"
              aria-expanded={shopping}
              onClick={() => {
                shop(!shopping);
                if (!shopping)
                  requestAnimationFrame(() =>
                    order.current?.scrollIntoView({
                      behavior: reduce ? "instant" : "smooth",
                      block: "center",
                    }),
                  );
              }}
            >
              Shop the Complete Look <ChevronDown size={16} />
            </button>
            {options.length > 1 && (
              <div className="ocPaging">
                <button
                  className="round"
                  aria-label="Previous look"
                  onClick={() => travel(current - 1)}
                >
                  <ArrowLeft />
                </button>
                <button
                  className="round"
                  aria-label="Next look"
                  onClick={() => travel(current + 1)}
                >
                  <ArrowRight />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {shopping && (
        <div ref={order} className="ocOrder">
          <Picker
            key={story.name}
            title={story.title}
            rows={ids.map((id) => ({
              label: commerce.lookup(id).name,
              options: [id],
            }))}
          />
        </div>
      )}
    </section>
  );
}

type Row = { label: string; options: number[] };
const bridalRows: Row[] = [
  { label: "Necklace", options: [19, 18, 8, 4] },
  { label: "Earrings", options: [1, 9, 14, 11] },
  { label: "Ring", options: [0, 3, 7, 13, 15] },
  { label: "Wrist", options: [20, 6, 2, 12] },
  { label: "Accessory", options: [21, 16] },
];
const layeringRows: Row[] = [
  { label: "First necklace", options: [18, 8, 4] },
  { label: "Second necklace", options: [4, 8, 18] },
  { label: "Ring", options: [15, 13, 10, 0] },
  { label: "Bracelet", options: [12, 6, 2] },
];
function Picker({
  title,
  rows,
  kind = "look",
}: {
  title: string;
  rows: Row[];
  kind?: "bridal" | "layers" | "look";
}) {
  const [selected, select] = useState<(number | null)[]>(() =>
    rows.map((row, i) =>
      kind === "bridal" && i === 4 ? null : row.options[0],
    ),
  );
  const [sizes, size] = useState<Record<number, string>>({});
  const reduce = useReducedMotion();
  const lines = useShop((s) => s.lines);
  const items = selected
    .filter((id): id is number => id !== null)
    .map((id) => commerce.lookup(id));
  const variant = (id: number) => sizes[id] || commerce.lookup(id).variants[0];
  const full = items.some((p) =>
    lines.some(
      (l) =>
        l.id === p.id && !l.gift && l.variant === variant(p.id) && l.qty >= 99,
    ),
  );
  return (
    <section className={"ocPicker ocPicker-" + kind}>
      <div className="ocFlat">
        {items.length ? (
          items.map((p) => (
            <motion.button
              type="button"
              layout={!reduce}
              key={p.id}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: tempo.layout, ease }}
              onClick={() => quick(p.id)}
              aria-label={"Inspect " + p.name}
            >
              <img
                width={256}
                height={256}
                loading="lazy"
                src={cutout(p.id)}
                alt={p.name}
              />
            </motion.button>
          ))
        ) : (
          <p>Choose pieces for your arrangement.</p>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!items.length || full) return;
          items.forEach((p, i) =>
            useShop
              .getState()
              .change(p.id, variant(p.id), 1, i === items.length - 1),
          );
        }}
      >
        <span className="micro">
          {kind === "bridal"
            ? "Bridal jewellery builder"
            : kind === "layers"
              ? "The layering studio"
              : "Your selection"}
        </span>
        <h2>{title}</h2>
        <p>
          {kind === "layers"
            ? "Start with a shorter piece and add a second chain at a different length. "
            : ""}
          Arrange these designs together in a flat lay. Preview sizes are
          illustrative.
        </p>
        {rows.map(({ label, options }, i) => {
          const id = selected[i];
          const p = id === null ? null : commerce.lookup(id);
          return (
            <div key={label} className="ocRow">
              <label>
                <span>{label}</span>
                <select
                  value={id ?? ""}
                  onChange={(e) =>
                    select(
                      selected.map((item, n) =>
                        i === n
                          ? e.target.value === ""
                            ? null
                            : +e.target.value
                          : item,
                      ),
                    )
                  }
                >
                  <option value="">Leave out</option>
                  {options.map((n) => (
                    <option
                      key={n}
                      disabled={n !== id && selected.includes(n)}
                      value={n}
                    >
                      {commerce.lookup(n).name}
                    </option>
                  ))}
                </select>
              </label>
              {p && p.variants.length > 1 && (
                <label>
                  <span>Option</span>
                  <select
                    aria-label={label + " size"}
                    value={sizes[p.id] || ""}
                    required
                    onChange={(e) => size({ ...sizes, [p.id]: e.target.value })}
                  >
                    <option value="" disabled>
                      Select
                    </option>
                    {p.variants.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
              )}
              <span>{p ? money(p.price) : "—"}</span>
            </div>
          );
        })}
        <div className="ocSum" aria-live="polite">
          <span>Sample total</span>
          <strong>{money(items.reduce((sum, p) => sum + p.price, 0))}</strong>
        </div>
        <button disabled={!items.length || full} className="btn">
          {full ? "Bag limit reached" : "Add selection to bag"}
          <ArrowRight />
        </button>
      </form>
    </section>
  );
}

const chapters = [
  {
    title: "The Beginning",
    copy: "An oval of champagne light, held between the two of you.",
    image: "sketch",
    ids: [0, 3, 7],
  },
  {
    title: "The Celebration",
    copy: "For a night of music, choose drops that move with you.",
    image: "festive",
    ids: [9, 6, 16],
  },
  {
    title: "The Wedding Day",
    copy: "A sculpted neckline, a pair of drops and a little music at the wrist.",
    image: "bridal",
    ids: [19, 1, 20],
  },
  {
    title: "The Perfect Pair",
    copy: "Two bands with different reflections. Exchange a warm tone for a cool one, or wear them together.",
    image: "silver",
    ids: [15, 10, 13],
  },
  {
    title: "Forever After",
    copy: "Carry a detail from the ceremony into the everyday.",
    image: "everyday",
    ids: [8, 5, 14],
  },
];
const categories: Row[] = [
  { label: "Engagement jewellery", options: [0, 3, 7] },
  { label: "Wedding bands", options: [15, 10, 13] },
  { label: "Bridal jewellery sets", options: [19, 1, 20, 0] },
  { label: "Traditional bridal", options: [19, 9, 20, 21] },
  { label: "Contemporary bridal", options: [18, 14, 12] },
  { label: "Bridesmaid gifts", options: [8, 14, 5] },
  { label: "Groom accessories", options: [10, 15, 21] },
  { label: "Wedding guest", options: [4, 1, 6] },
  { label: "Reception", options: [3, 9, 18] },
  { label: "Anniversary", options: [0, 8, 13] },
];
function WeddingGallery() {
  const section = useRef<HTMLElement>(null);
  const [collection, choose] = useState(0);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      motionOK,
      () => {
        const wedding = section.current!;
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: wedding.querySelector(".ocPassage")!,
            start: () => (window.innerWidth <= 740 ? "top 64px" : "top 70px"),
            end: () => (window.innerWidth <= 740 ? "+=210" : "bottom bottom"),
            scrub: 0.55,
          },
        });
        timeline
          .fromTo(".ocLeft", { rotateY: 0 }, { rotateY: -107, duration: 1 }, 0)
          .fromTo(".ocRight", { rotateY: 0 }, { rotateY: 107, duration: 1 }, 0)
          .fromTo(
            ".ocOuter",
            { scale: 1, filter: "brightness(.89)" },
            { scale: 1.13, filter: "brightness(1.05)", duration: 1.15 },
            0,
          )
          .to(".ocArch", { opacity: 0, duration: 0.32 }, 0.77)
          .fromTo(
            ".ocFloral",
            { yPercent: 12, scale: 1.1 },
            { yPercent: 0, scale: 1, duration: 1.15 },
            0,
          );
        wedding.querySelectorAll(".ocChapter").forEach((el, i) => {
          const motion = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: "top 94%",
              end: "center 58%",
              scrub: 0.5,
            },
          });
          motion
            .from(
              el.querySelector(".ocChapterImage")!,
              [
                { clipPath: "inset(0 0 95% 0)" },
                { rotation: 6, scale: 0.78 },
                { clipPath: "inset(0 45% 0 45%)" },
                { xPercent: 15, scale: 0.86 },
                { scale: 1.16 },
              ][i],
            )
            .from(
              el.querySelectorAll(".ocStrip button"),
              { y: 25, rotate: 6, stagger: 0.08 },
              0,
            );
        });
      },
      section,
    );
    return () => mm.revert();
  }, []);
  return (
    <section ref={section} className="ocWedding">
      <div className="ocPassage">
        <div className="ocDoorway">
          <div className="ocHall">
            <img
              className="ocOuter"
              src={photo("wedding")}
              fetchPriority="high"
              width={620}
              height={620}
              alt="A necklace on a velvet stand beneath a sunlit stone arch, flanked by white lilies"
            />
            <img className="ocFloral" src="/portraits/17-sm.webp" alt="" />
            <div className="ocArch">
              <div aria-hidden="true" className="ocLeaf ocLeft" />
              <div aria-hidden="true" className="ocLeaf ocRight" />
            </div>
          </div>
          <div className="ocInvitation">
            <div className="micro">The Wedding Atelier</div>
            <h1>
              For the Day.
              <br />
              <em>For Every Day After.</em>
            </h1>
            <div className="ocButtons">
              <a className="btn" href="#wedding-chapters">
                Explore the chapters <ArrowRight />
              </a>
              <a className="line" href="#bridal-builder">
                Build your bridal look
              </a>
            </div>
            <a href="#wedding-shop" className="line">
              Shop wedding jewellery
            </a>
          </div>
        </div>
      </div>
      <div id="wedding-chapters" className="ocChapters">
        {chapters.map(({ title, copy, image, ids }, i) => (
          <article key={title} className="ocChapter">
            <div className="ocChapterFrame">
              <img
                width={600}
                height={600}
                loading="lazy"
                className="ocChapterImage"
                src={i === 0 ? picture(image) : photo(image)}
                alt={title + " styling study"}
              />
            </div>
            <div className="ocChapterWords">
              <span className="micro">Chapter　0{i + 1}</span>
              <h2>{title}</h2>
              <p>{copy}</p>
              <DetailsStrip ids={ids} />
            </div>
          </article>
        ))}
      </div>
      <div className="ocWeddingEdits">
        <h2>
          Dress for the <em>occasion</em>
        </h2>
        <div className="ocTopics">
          {categories.map((c, i) => (
            <button
              aria-pressed={collection === i}
              onClick={() => choose(i)}
              key={c.label}
            >
              {c.label}
            </button>
          ))}
        </div>
        <DetailsStrip ids={categories[collection].options} />
      </div>
    </section>
  );
}

function ShopSection({ path, name }: { path: string; name: string }) {
  return (
    <section className="ocShopping" id={path.slice(1) + "-shop"}>
      <h2>
        {name} <em>jewellery</em>
      </h2>
      <p className="note">{demo}</p>
      <Catalogue path={path} />
    </section>
  );
}

export function Wedding() {
  return (
    <div className="ocRoute">
      <WeddingGallery />
      <Magazine options={[looks[0], looks[5]]} />
      <div id="bridal-builder">
        <Picker
          title="Compose your bridal look"
          rows={bridalRows}
          kind="bridal"
        />
      </div>
      <ShopSection path="/wedding" name="Wedding" />
    </div>
  );
}

function Lattice() {
  return (
    <svg
      className="ocLattice"
      aria-hidden="true"
      viewBox="0 0 600 600"
      fill="none"
      stroke="currentColor"
      strokeWidth={0.85}
    >
      <defs>
        <pattern
          id="ocCarving"
          width="120"
          height="120"
          patternUnits="userSpaceOnUse"
        >
          {[0, 90, 180, 270].map((a) => (
            <path
              className="ocLine"
              key={a}
              transform={"rotate(" + a + " 60 60)"}
              pathLength={1}
              strokeDasharray="1 1"
              d="M 0 0 L 15 36 L 48 48 L 36 15 Z M 60 0 Q 38 25 60 51 Q 82 25 60 0 M 60 60 L 34 0 M 60 60 L 0 34 M 60 45 Q 55 59 45 60"
            />
          ))}
        </pattern>
      </defs>
      <rect width="600" height="600" fill="url(#ocCarving)" />
    </svg>
  );
}
export function Traditional() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      motionOK,
      () => {
        gsap
          .timeline()
          .from(".ocLine", {
            strokeDashoffset: 1,
            stagger: 0.15,
            duration: 0.95,
            ease: "power2.out",
          })
          .from(
            ".ocPalace img",
            { scale: 1.08, duration: 1.25, ease: "power3.out" },
            0,
          );
        gsap.from(".ocNiche img", {
          clipPath: "inset(0 0 92% 0 round 50% 50% 0 0)",
          y: 36,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: ".ocNiches", start: "top 85%", once: true },
        });
      },
      ref,
    );
    return () => mm.revert();
  }, []);
  return (
    <div className="ocRoute">
      <section className="ocTrad" ref={ref}>
        <div className="ocMahal">
          <div className="ocPalace">
            <Lattice />
            <div>
              <img
                width={640}
                height={640}
                fetchPriority="high"
                src={photo("traditional")}
                alt="Traditional jewellery and textile styling"
              />
            </div>
          </div>
          <div className="ocTradCopy">
            <span className="micro">Roots of Royalty</span>
            <h1>
              Heritage,
              <br />
              <em>Reimagined.</em>
            </h1>
            <p>
              A fine lattice, a gilded curve. The lines of a palace window find
              a new scale in jewellery.
            </p>
            <a className="btn" href="#traditional-shop">
              Shop traditional <ArrowRight />
            </a>
          </div>
        </div>
        <div className="ocNiches">
          {[19, 9, 20].map((id) => (
            <button key={id} className="ocNiche" onClick={() => quick(id)}>
              <img
                width={225}
                height={225}
                src={cutout(id)}
                loading="lazy"
                alt=""
              />
              <span>{commerce.lookup(id).name}</span>
              <Plus size={18} />
            </button>
          ))}
        </div>
      </section>
      <Magazine options={[looks[5], looks[1], looks[0]]} />
      <ShopSection path="/traditional" name="Traditional" />
    </div>
  );
}

const hours = [
  {
    name: "Morning",
    time: "08.00",
    image: "everyday",
    title: "An open collar",
    copy: "Let a fine pendant rest in the opening of a linen shirt. Pick out the glint of its chain with a pair of small hoops.",
    ids: [8, 5, 13],
  },
  {
    name: "Afternoon",
    time: "14.00",
    image: "silver",
    title: "Clean lines",
    copy: "Echo the edge of a neat shirt cuff in a polished bracelet. Keep the rest close to the skin with a slim band and studs.",
    ids: [12, 10, 14],
  },
  {
    name: "Evening",
    time: "19.00",
    image: "statement",
    title: "Last light",
    copy: "Trade the shirt for a low neckline. A second necklace traces a shorter arc above a pendant.",
    ids: [18, 4, 5],
  },
];
export function Everyday() {
  const [active, choose] = useState(0);
  const scene = hours[active];
  const reduce = useReducedMotion();
  return (
    <div className="ocRoute">
      <section className={"ocDay ocHour" + active}>
        <div className="ocSun">
          <motion.img
            key={scene.image}
            width={720}
            height={720}
            fetchPriority="high"
            src={photo(scene.image)}
            alt={scene.name + " styling"}
            initial={reduce ? false : { scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: tempo.photo, ease }}
          />
        </div>
        <div className="ocMorning">
          <span className="micro">Everyday Elegance</span>
          <h1>
            Little Details.
            <br />
            <em>Lasting Impressions.</em>
          </h1>
          <a className="line" href="#everyday-shop">
            Shop everyday
          </a>
          <div className="ocTopics">
            {hours.map(({ name, time }, i) => (
              <button
                key={name}
                aria-pressed={i === active}
                onClick={() => choose(i)}
              >
                <span>{time}</span>
                {name}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <h3>{scene.title}</h3>
            <p>{scene.copy}</p>
            <DetailsStrip ids={scene.ids} />
          </div>
        </div>
      </section>
      <Picker title="A study in layers" kind="layers" rows={layeringRows} />
      <ShopSection path="/everyday" name="Everyday" />
    </div>
  );
}
export function Lookbook() {
  return (
    <div className="ocRoute">
      <Magazine options={looks} cover />
    </div>
  );
}
export function ShopLook() {
  return <Magazine compact options={[looks[3], looks[0], looks[2]]} />;
}
