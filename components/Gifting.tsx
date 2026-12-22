"use client";
import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowLeft, Plus, Check, X } from "lucide-react";
import { GiftCeremony } from "./GiftCeremony";
import { Catalogue } from "./Shop";
import {
  commerce,
  money,
  picture,
  type Product,
  type Gift,
} from "@/lib/catalogue";
import { destinations, tone } from "@/lib/discovery";
import { useShop } from "@/lib/store";

export { GiftPreview } from "./GiftCeremony";

// Editorial selections for the local preview. Replace with supported gift SKUs and fees.
const pieces = commerce.list("/gifting");
const recipients: Record<string, number[]> = {
  "For her": [1, 8, 14, 6, 3, 9, 13, 11],
  "For him": [10, 12, 4, 15, 2, 21],
  "For mother": destinations["/occasion/mothers-day"].ids,
  "For sister": [16, 13, 14, 17, 1, 5, 11],
  "For friends": [11, 5, 17, 4, 14, 16, 8],
  "For couples": [15, 10, 13, 3, 7, 0],
  "For myself": destinations["/occasion/self-gifting"].ids,
};
const occasions: Record<string, number[]> = {
  Birthday: destinations["/occasion/birthday"].ids,
  Anniversary: destinations["/occasion/anniversary"].ids,
  Wedding: destinations["/occasion/wedding"].ids,
  Festive: destinations["/occasion/festive"].ids,
  Graduation: destinations["/occasion/graduation"].ids,
  "Just because": destinations["/everyday"].ids,
};
const styles = Object.fromEntries(
  [
    "minimalist",
    "classic",
    "romantic",
    "statement",
    "traditional",
    "sculptural",
  ].map((slug) => {
    const d = destinations["/style/" + slug];
    return [d.name, d.ids];
  }),
) as Record<string, number[]>;
const formats: Record<string, number[]> = {
  "Personalised card": pieces.map((p) => p.id),
  "Jewellery gift sets": destinations["/type/sets"].ids,
  "Self-love gifts": recipients["For myself"],
};
const editGroups = {
  "By recipient": recipients,
  "By occasion": occasions,
  "By presentation": formats,
};
const budget = [250, 500, 900, 1500];
const limits = Object.fromEntries(budget.map((n) => ["Up to " + money(n), n]));
const prompts = [
  { question: "Who is the gift for?", choices: Object.keys(recipients) },
  { question: "What’s the occasion?", choices: Object.keys(occasions) },
  {
    question: "Which style feels like them?",
    choices: [...Object.keys(styles), "Any style"],
  },
  {
    question: "What is your budget?",
    choices: [...Object.keys(limits), "Any budget"],
  },
  {
    question: "Which finish do they prefer?",
    choices: [...new Set(pieces.map((p) => tone(p.id))), "Any finish"],
  },
];
const charge = 8;
const capacity = 3;
const snapshot = (id: number) => picture(id === 0 ? "0-sm" : id);
function suggest([person, occasion, style, limit, finish]: string[]) {
  const score = (p: Product) =>
    Number(recipients[person]?.includes(p.id)) +
    2 * Number(occasions[occasion]?.includes(p.id)) +
    3 * Number(styles[style]?.includes(p.id) ?? false);
  return pieces
    .filter(
      (p) =>
        p.price <= (limits[limit] ?? Infinity) &&
        (finish === "Any finish" || tone(p.id) === finish),
    )
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3);
}

type Choose = (piece: Product) => void;
function Finder({ choose, full }: { choose: Choose; full: boolean }) {
  const [answers, set] = useState<string[]>([]);
  const reduced = useReducedMotion();
  const step = answers.length;
  const current = prompts[step];
  const matches = current ? [] : suggest(answers);
  const title = useRef<HTMLHeadingElement>(null);
  function update(next: string[]) {
    set(next);
    title.current?.focus({ preventScroll: true });
  }
  return (
    <section className="gzFinder" id="gift-finder">
      <img
        className="gzCampaign"
        src="/campaign/gifting.webp"
        alt="BELZARELLE gift presentation"
        loading="lazy"
      />
      <div className="gzQuiz">
        <p className="micro">
          Gift finder　·　{current ? "0" + (step + 1) + " / 05" : "Your edit"}
        </p>
        <div className="gzProgress">
          <motion.span
            initial={false}
            animate={{ scaleX: Math.min((step + 1) / 5, 1) }}
            transition={{ duration: reduced ? 0 : 0.38 }}
          />
        </div>
        <h2 ref={title} tabIndex={-1} aria-live="polite">
          {current?.question ??
            (matches.length ? "Chosen for you" : "Try another finish")}
        </h2>
        <motion.div
          key={step}
          initial={reduced || !step ? false : { opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduced ? 0 : 0.35 }}
        >
          {current ? (
            <div className="gzChoices">
              {current.choices.map((c) => (
                <button key={c} onClick={() => update([...answers, c])}>
                  {c}
                </button>
              ))}
            </div>
          ) : (
            <>
              <p className="note">{answers.join(" · ")}</p>
              {matches.length > 0 ? (
                <div className="gzMatches">
                  {matches.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => choose(p)}
                      aria-label={"Choose " + p.name + " for my gift box"}
                    >
                      <span>
                        <img src={snapshot(p.id)} alt="" />
                      </span>
                      <b>{p.name}</b> {money(p.price)} <ArrowRight size={16} />
                    </button>
                  ))}
                </div>
              ) : (
                <p>
                  There are no pieces with this finish in your budget. Go back
                  to change your preferences.
                </p>
              )}
              {!!matches.length && (
                <p className="note">
                  {full
                    ? "Your box is full. Remove a piece below to add another."
                    : "Choose a piece to personalise its presentation below."}
                </p>
              )}
            </>
          )}
        </motion.div>
        <div className="gzBack">
          {step > 0 && (
            <button
              className="line"
              onClick={() => update(answers.slice(0, -1))}
            >
              <ArrowLeft size={15} /> Back
            </button>
          )}
          {step > 1 && (
            <button className="line" onClick={() => update([])}>
              Start again
            </button>
          )}
        </div>
        <p className="note">
          Sample prices per piece, excluding optional wrapping. Finish describes
          the colour in the design study.
        </p>
      </div>
    </section>
  );
}

function Picker({ selected, toggle }: { selected: Product[]; toggle: Choose }) {
  const [category, filter] = useState("");
  const [limit, cap] = useState("");
  const ids = Object.assign({}, recipients, occasions, formats)[category] as
    number[] | undefined;
  const filtered = pieces.filter(
    (p) => (!ids || ids.includes(p.id)) && (!limit || p.price <= Number(limit)),
  );
  return (
    <div className="gzPicker">
      <div className="gzFilter">
        <label>
          Gift edit
          <select value={category} onChange={(e) => filter(e.target.value)}>
            <option value="">All gifts</option>
            {Object.entries(editGroups).map(([group, entries]) => (
              <optgroup label={group} key={group}>
                {Object.keys(entries).map((name) => (
                  <option key={name} value={name}>
                    {name}
                    {group === "By occasion" ? " gifts" : ""}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label>
          Budget per piece
          <select value={limit} onChange={(e) => cap(e.target.value)}>
            <option value="">Any budget</option>
            {budget.map((n) => (
              <option key={n} value={n}>
                Up to {money(n)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div
        className="gzTray"
        role="group"
        aria-label="Pieces for your gift box"
        data-lenis-prevent
      >
        {filtered.map((p) => {
          const added = selected.some((item) => item.id === p.id);
          return (
            <button
              type="button"
              key={p.id}
              aria-pressed={added}
              disabled={!added && selected.length >= capacity}
              onClick={() => toggle(p)}
              aria-label={
                (added ? "Remove " : "Add ") +
                p.name +
                (added ? " from" : " to") +
                " gift box"
              }
            >
              <img loading="lazy" src={snapshot(p.id)} alt="" />
              <span>
                {p.name}
                <small>{money(p.price)}</small>
              </span>
              {added ? <Check size={17} /> : <Plus size={17} />}
            </button>
          );
        })}
        {!filtered.length && (
          <p>
            No pieces in this edit meet the selected budget.{" "}
            <button type="button" className="line" onClick={() => cap("")}>
              Clear budget
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

type Preferences = Omit<Gift, "group" | "charge">;
const defaults: Preferences = {
  box: "Obsidian",
  ribbon: "Black",
  wrap: true,
  message: "",
  receipt: true,
};
function Presentation({
  selected,
  details,
}: {
  selected: Product[];
  details: Preferences;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      className={
        "gzDisplay " +
        (details.box === "Ivory" ? "gzLight " : "") +
        (details.ribbon === "Champagne" ? "gzGold " : "") +
        (details.wrap ? "gzWrapped" : "")
      }
    >
      <div className="gzStudioBox">
        <div className="gzSpots">
          {selected.map((p) => (
            <motion.img
              key={p.id}
              layout={!reduced}
              initial={reduced ? false : { opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              src={snapshot(p.id)}
              alt={p.name}
            />
          ))}
          {!selected.length && <span className="gzBlank">Your selection</span>}
        </div>
      </div>
      <div className="gzCard" role="group" aria-label="Gift card preview">
        <img
          loading="lazy"
          src="/images/monogram.png"
          width="203"
          height="202"
          alt="BZ"
        />
        <p>{details.message.trim() || "Your message"}</p>
      </div>
    </div>
  );
}

function GiftIntent({ select }: { select: (items: Product[]) => void }) {
  const id = useSearchParams().get("piece");
  useEffect(() => {
    const selected = pieces.find((p) => String(p.id) === id);
    if (!selected) return;
    const frame = requestAnimationFrame(() => {
      select([selected]);
      const title = document.getElementById("gift-studio");
      title?.focus({ preventScroll: true });
      title?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [id, select]);
  return null;
}

export function Gifting() {
  const [selected, set] = useState<Product[]>([]);
  const [sizes, size] = useState<Record<number, string>>({});
  const [details, edit] = useState(defaults);
  const studio = useRef<HTMLHeadingElement>(null);
  const wrapping = details.wrap ? charge : 0;
  const fee = selected.length * wrapping;
  const cost = selected.reduce((total, p) => total + p.price, 0);
  const full = selected.length === capacity;
  function choose(p: Product) {
    if (!full && !selected.some(({ id }) => id === p.id)) set([...selected, p]);
    studio.current?.focus({ preventScroll: true });
    studio.current?.scrollIntoView({ block: "start" });
  }
  function toggle(p: Product) {
    if (selected.some(({ id }) => id === p.id))
      set(selected.filter((item) => item.id !== p.id));
    else if (!full) set([...selected, p]);
  }
  function add() {
    const group = crypto.randomUUID?.() ?? "gift-" + Date.now();
    const gift: Gift = {
      ...details,
      message: details.message.trim(),
      charge: wrapping,
      group,
      ribbon: details.wrap ? details.ribbon : "None",
    };
    selected.forEach((p, i) =>
      useShop
        .getState()
        .change(
          p.id,
          sizes[p.id] || p.variants[0],
          1,
          i === selected.length - 1,
          gift,
        ),
    );
    set([]);
    size({});
    edit(defaults);
  }
  return (
    <div className="gzDestination">
      <Suspense fallback={null}>
        <GiftIntent select={set} />
      </Suspense>
      <GiftCeremony message={details.message} />
      <Finder choose={choose} full={full} />
      <section className="gzBuilder">
        <div className="gzTitle">
          <p className="micro">Personalisation studio</p>
          <h2 id="gift-studio" ref={studio} tabIndex={-1}>
            Build a <em>gift box.</em>
          </h2>
          <p>
            Combine up to three pieces and write a card. Preview packaging and
            sample prices in euros.
          </p>
        </div>
        <div className="gzBuild">
          <div className="gzPreview" id="gift-preview">
            <Presentation selected={selected} details={details} />
            <p className="note">
              Illustrative arrangement · Sizes and packaging are demonstration
              options.
            </p>
          </div>
          <form
            className="gzConfigure"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <h3 aria-live="polite">
              Your pieces{" "}
              <small>
                {selected.length} / {capacity}
              </small>
            </h3>
            <Picker selected={selected} toggle={toggle} />
            {selected.map((p) => (
              <div className="gzRow" key={p.id}>
                <span>{p.name}</span>
                {p.variants.length > 1 ? (
                  <select
                    required
                    aria-label={p.name + " size or length"}
                    value={sizes[p.id] ?? ""}
                    onChange={(e) => size({ ...sizes, [p.id]: e.target.value })}
                  >
                    <option value="">
                      {["Necklaces", "Anklets"].includes(p.category)
                        ? "Length"
                        : "Size"}
                    </option>
                    {p.variants.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                ) : (
                  <small>{p.variants[0]}</small>
                )}
                <button
                  type="button"
                  className="icon"
                  aria-label={"Remove selected " + p.name}
                  onClick={() => toggle(p)}
                >
                  <X />
                </button>
              </div>
            ))}
            {full && (
              <p className="note">
                Your box is full. Remove a piece to change the selection.
              </p>
            )}
            <h3>Finishing touches</h3>
            <div className="gzFilter">
              <label>
                Box style
                <select
                  value={details.box}
                  onChange={(e) => edit({ ...details, box: e.target.value })}
                >
                  <option>Obsidian</option>
                  <option>Ivory</option>
                </select>
              </label>
              <label>
                Satin ribbon
                <select
                  disabled={!details.wrap}
                  value={details.ribbon}
                  onChange={(e) => edit({ ...details, ribbon: e.target.value })}
                >
                  <option>Black</option>
                  <option>Champagne</option>
                </select>
              </label>
            </div>
            <label className="gzCheck">
              <input
                type="checkbox"
                checked={details.wrap}
                onChange={(e) => edit({ ...details, wrap: e.target.checked })}
              />
              Gift wrapping · {money(charge)} per piece
            </label>
            <label className="gzCheck">
              <input
                type="checkbox"
                checked={details.receipt}
                onChange={(e) =>
                  edit({ ...details, receipt: e.target.checked })
                }
              />
              Include a price-free gift receipt
            </label>
            <label className="gzMessage">
              Your message <small>{details.message.length} / 120</small>
              <textarea
                rows={3}
                maxLength={120}
                value={details.message}
                onChange={(e) => edit({ ...details, message: e.target.value })}
                placeholder="Write an optional note"
              />
            </label>
            <p className="note">
              Use a sample message. Your note stays in this browser with your
              bag.
            </p>
            <a className="line gzCheckGift" href="#gift-preview">
              Preview your gift
            </a>
            <div className="gzCost" aria-live="polite">
              <p>
                Jewellery <span>{money(cost)}</span>
              </p>
              <p>
                Gift wrapping <span>{money(fee)}</span>
              </p>
              <p>
                Gift total <span>{money(cost + fee)}</span>
              </p>
            </div>
            <button type="submit" disabled={!selected.length} className="btn">
              Add gift to bag <ArrowRight />
            </button>
          </form>
        </div>
      </section>
      <section className="section">
        <h2>
          Explore all <em>gifts</em>
        </h2>
        <p className="note">Concept jewellery · Sample prices in euros</p>
        <Catalogue path="/gifting" />
      </section>
    </div>
  );
}
