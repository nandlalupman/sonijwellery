"use client";
import Link from "next/link";
import { useState, useRef, useEffect, useLayoutEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Heart,
  Plus,
  Minus,
  Search,
  X,
  Maximize2,
} from "lucide-react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { fittingFor } from "@/lib/fittings";
import { useShop } from "@/lib/store";
import { companions, tone } from "@/lib/discovery";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { spring, tempo } from "@/lib/motion";
import {
  commerce,
  money,
  Product,
  picture,
  productUrl,
  demo,
  collections,
  collectionUrl,
} from "@/lib/catalogue";
gsap.registerPlugin(Flip);

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="empty">
      <h2>{children}</h2>
      <Link className="btn" href="/jewellery">
        All Jewellery <ArrowRight />
      </Link>
    </div>
  );
}
export function Save({ p }: { p: Product }) {
  const saved = useShop((s) => s.saved.includes(p.id));
  return (
    <button
      className="icon save"
      aria-pressed={saved}
      aria-label={
        (saved ? "Remove from wishlist, " : "Save to wishlist, ") + p.name
      }
      onClick={() => useShop.getState().toggle(p.id)}
    >
      <Heart fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
export function Art({
  p,
  alt = false,
  eager = false,
}: {
  p: Product;
  alt?: boolean;
  eager?: boolean;
}) {
  return (
    <div
      className={"art" + (alt ? " detail" : "")}
      data-tone={tone(p.id)}
      data-kind={p.category}
    >
      <img
        loading={eager ? "eager" : "lazy"}
        src={p.id === 0 && !eager ? "/thumbs/0-480.webp" : picture(p.id)}
        alt={p.name + (alt ? " detail" : "")}
      />
    </div>
  );
}
function ComparePiece({ p }: { p: Product }) {
  const active = useShop((s) => s.comparing.includes(p.id));
  const limit = useShop((s) => s.comparing.length >= 3);
  return (
    <button
      className="comparePiece"
      aria-pressed={active}
      disabled={!active && limit}
      aria-label={"Compare " + p.name}
      onClick={() => useShop.getState().compare(p.id)}
    >
      {active ? <Minus size={15} /> : <Plus size={15} />}
      {active ? "Remove" : "Compare"}
    </button>
  );
}
function Compare() {
  const comparing = useShop((s) => s.comparing);
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="comparePane"
    >
      <p role="status">
        Compare up to three pieces · {comparing.length} selected
      </p>
      <div className="compareRow">
        {comparing.map((id) => {
          const p = commerce.lookup(id);
          return (
            <motion.article key={id} layout={!reduced}>
              <Link href={productUrl(p)}>
                <Art p={p} />
                <h3>{p.name}</h3>
              </Link>
              <span>
                {money(p.price)} · {tone(id)}
              </span>
              <p>{p.variants.join(" · ")}</p>
              <ComparePiece p={p} />
            </motion.article>
          );
        })}
      </div>
    </motion.div>
  );
}
function Organise({ p }: { p: Product }) {
  const { folders, file, saved } = useShop();
  const [editing, set] = useState(false);
  const names = [...new Set(saved.map((id) => folders[id]).filter(Boolean))];
  return editing ? (
    <form
      className="folderForm"
      onSubmit={(e) => {
        e.preventDefault();
        const value = String(
          new FormData(e.currentTarget).get("folder") || "",
        ).trim();
        if (value) {
          file(p.id, value);
          set(false);
        }
      }}
    >
      <input
        required
        maxLength={32}
        name="folder"
        aria-label={"New list for " + p.name}
        placeholder="List name"
      />
      <button type="submit">Save</button>
      <button type="button" onClick={() => set(false)}>
        Cancel
      </button>
    </form>
  ) : (
    <select
      className="filePiece"
      aria-label={"List for " + p.name}
      value={folders[p.id] || ""}
      onChange={(e) => {
        if (e.target.value === "+new") set(true);
        else file(p.id, e.target.value);
      }}
    >
      <option value="">Unfiled</option>
      {names.map((name) => (
        <option key={name}>{name}</option>
      ))}
      <option value="+new">Create a list…</option>
    </select>
  );
}
export function Cards({
  items,
  compare = false,
  organise = false,
}: {
  items: Product[];
  compare?: boolean;
  organise?: boolean;
}) {
  return (
    <div className="cards">
      {items.map((p) => (
        <article className="card" key={p.id} data-flip-id={"piece" + p.id}>
          <Link href={productUrl(p)}>
            <div className="pair">
              <Art p={p} />
              <Art p={p} alt />
            </div>
            <h3>{p.name}</h3>
            <span>{money(p.price)}</span>
          </Link>
          <Save p={p} />
          <button
            className="quick"
            onClick={() => useShop.getState().show(p.id)}
            aria-label={"Quick view " + p.name}
          >
            <Plus size={15} /> Quick view
          </button>
          {compare && <ComparePiece p={p} />}
          {organise && <Organise p={p} />}
        </article>
      ))}
    </div>
  );
}
export function PersonalShelf({ id }: { id: number }) {
  const recent = useShop((s) => s.recent);
  const current = commerce.lookup(id);
  const matches = companions(id)
    .map((merch) => commerce.lookup(merch))
    .filter((p) => p.category !== current.category);
  const selected = matches
    .filter(
      (p, i) =>
        matches.findIndex((other) => other.category === p.category) === i,
    )
    .slice(0, 4);
  const seen = recent
    .filter((n) => n !== id)
    .slice(0, 4)
    .map((n) => commerce.lookup(n));
  return (
    <div className="personalShelf">
      {selected.length > 0 && (
        <>
          <h2>
            Complete the <em>look</em>
          </h2>
          <p className="note">
            Selected by shared styles and occasions · Sample prices in EUR
          </p>
          <Cards items={selected} />
        </>
      )}
      {seen.length > 0 && (
        <>
          <h2>
            Recently <em>viewed</em>
          </h2>
          <p className="note">{demo}</p>
          <Cards items={seen} />
        </>
      )}
    </div>
  );
}
export function SearchForm({
  initial = "",
  onChange,
}: {
  initial?: string;
  onChange?: (v: string) => void;
}) {
  return (
    <form action="/search" className="searchForm">
      <input
        type="search"
        aria-label="Search jewellery"
        name="q"
        defaultValue={initial}
        placeholder="Search by piece or collection"
        onChange={(e) => onChange?.(e.target.value)}
      />
      <button className="icon" aria-label="Submit search">
        <Search />
      </button>
    </form>
  );
}
function Listing({ path }: { path: string }) {
  const q = useSearchParams().get("q") || "";
  const saved = useShop((s) => s.saved);
  const folders = useShop((s) => s.folders);
  const [folder, selectFolder] = useState("");
  const [finish, setFinish] = useState("");
  const [compare, startCompare] = useState(false);
  const wishlist = path === "/wishlist";
  const names = [...new Set(saved.map((id) => folders[id]).filter(Boolean))];
  const currentFolder = names.includes(folder) ? folder : "";
  const [cat, setCat] = useState(""),
    [limit, setLimit] = useState(""),
    [sort, setSort] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const before = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const animate = () => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      before.current = Flip.getState(root.current!.querySelectorAll(".card"));
  };
  useLayoutEffect(() => {
    if (!before.current) return;
    const anim = Flip.from(before.current, {
      duration: tempo.layout,
      ease: "power2.out",
      absoluteOnLeave: true,
    });
    before.current = null;
    return () => {
      anim.kill();
    };
  }, [cat, limit, sort, finish, currentFolder]);
  const all = commerce
    .list(path, path === "/search" ? q : "")
    .filter((p) => !wishlist || saved.includes(p.id));
  const categories = [...new Set(all.map((p) => p.category))];
  const finishes = [...new Set(all.map((p) => tone(p.id)))];
  const list = all.filter(
    (p) =>
      (!wishlist || !currentFolder || folders[p.id] === currentFolder) &&
      (!finish || tone(p.id) === finish) &&
      (!cat || p.category === cat) &&
      (!limit || p.price <= +limit),
  );
  if (sort)
    list.sort((a, b) => (a.price - b.price) * (sort === "low" ? 1 : -1));
  if (path === "/wishlist" && !saved.length)
    return <Empty>Your wishlist is empty</Empty>;
  return (
    <div ref={root}>
      {path === "/search" && <SearchForm initial={q} key={q} />}
      <div className="filters">
        {wishlist && names.length > 0 && (
          <select
            aria-label="Wishlist collection"
            value={currentFolder}
            onChange={(e) => {
              animate();
              selectFolder(e.target.value);
            }}
          >
            <option value="">All lists</option>
            {names.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
        <select
          aria-label="Category"
          value={cat}
          onChange={(e) => {
            animate();
            setCat(e.target.value);
          }}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Price"
          value={limit}
          onChange={(e) => {
            animate();
            setLimit(e.target.value);
          }}
        >
          <option value="">All prices</option>
          {[250, 500, 800, 1200].map((v) => (
            <option key={v} value={v}>
              Up to {money(v)}
            </option>
          ))}
        </select>
        <select
          aria-label="Finish"
          value={finish}
          onChange={(e) => {
            animate();
            setFinish(e.target.value);
          }}
        >
          <option value="">All finishes</option>
          {finishes.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select
          aria-label="Sort by"
          value={sort}
          onChange={(e) => {
            animate();
            setSort(e.target.value);
          }}
        >
          <option value="">Featured</option>
          <option value="low">Price, low to high</option>
          <option value="high">Price, high to low</option>
        </select>
        <button
          className="line compareToggle"
          aria-expanded={compare}
          onClick={() => startCompare(!compare)}
        >
          {compare ? "Close comparison" : "Compare"}
        </button>
        <span aria-live="polite">
          {list.length} {list.length === 1 ? "piece" : "pieces"}
        </span>
      </div>
      {compare && <Compare />}
      {list.length ? (
        <Cards items={list} compare={compare} organise={wishlist} />
      ) : (
        <div className="empty">
          <h2>No pieces found</h2>
          <button
            className="line"
            onClick={() => {
              setCat("");
              setLimit("");
              setSort("");
              setFinish("");
              selectFolder("");
            }}
          >
            Clear filters
          </button>
          　
          <Link className="line" href="/jewellery">
            Browse all jewellery
          </Link>
        </div>
      )}
    </div>
  );
}
export function Catalogue({ path }: { path: string }) {
  return (
    <Suspense fallback={<p role="status">Loading pieces…</p>}>
      <Listing key={path} path={path} />
    </Suspense>
  );
}
export function Buy({ p, quick = false }: { p: Product; quick?: boolean }) {
  useEffect(() => {
    const track = () => useShop.getState().viewed(p.id);
    if (useShop.persist.hasHydrated()) track();
    else return useShop.persist.onFinishHydration(track);
  }, [p.id]);
  const [variant, set] = useState(p.variants.length === 1 ? p.variants[0] : "");
  const [warn, error] = useState(false);
  const group = collections.find((c) => c.ids.includes(p.id));
  const isRing = p.category === "Rings" || p.category === "Bands";
  const length = p.category === "Necklaces" || p.category === "Anklets";
  const Title = quick ? "h2" : "h1";
  const full = useShop((s) =>
    s.lines.some(
      (l) => !l.gift && l.id === p.id && l.variant === variant && l.qty === 99,
    ),
  );
  return (
    <div className="purchase">
      {quick && <Art p={p} eager />}
      <Link
        className="micro"
        href={
          group
            ? collectionUrl(group.id)
            : "/finish/" + tone(p.id).split(" ")[0].toLowerCase()
        }
      >
        {group?.name || tone(p.id)}
      </Link>
      <Title>{p.name}</Title>
      <p>
        {money(p.price)} <small> · Sample price</small>
      </p>
      <p>{p.description}</p>
      {p.variants.length > 1 && (
        <fieldset>
          <legend>
            {length ? "Length" : "Size"} {isRing && " (EU)"}
          </legend>
          <div className="flex flex-wrap gap-2">
            {p.variants.map((v) => (
              <button
                key={v}
                aria-pressed={variant === v}
                onClick={() => {
                  set(v);
                  error(false);
                }}
              >
                {v}
              </button>
            ))}
          </div>
          {warn && <p role="alert">Please select an option to continue.</p>}
          <details>
            <summary>Size guide</summary>
            <p>
              {length
                ? "Use a soft tape to follow the intended line of the piece. Compare that length to the sample centimetre options."
                : isRing
                  ? "Match the inner circumference of a well-fitting ring in millimetres to the EU number. For example, 52 mm corresponds to EU 52."
                  : "Sample wrist measurements are 14–15 cm for Small, 16–17 cm for Medium and 18–19 cm for Large."}
            </p>
          </details>
        </fieldset>
      )}
      <div className="buybar">
        <button
          disabled={full}
          className="btn grow"
          onClick={() =>
            variant
              ? useShop.getState().change(p.id, variant, 1, true)
              : error(true)
          }
        >
          {full ? "Bag limit reached" : "Add to Bag"} <ArrowRight />
        </button>
        <Save p={p} />
      </div>
      {quick ? (
        <Link className="line" href={productUrl(p)}>
          View full details
        </Link>
      ) : (
        <>
          {fittingFor(p.id) && (
            <div>
              <Link
                className="line giftLink"
                href={"/virtual-try-on?piece=" + p.slug}
              >
                Try It On
              </Link>
            </div>
          )}
          <Link className="line giftLink" href={"/gifting?piece=" + p.id}>
            Explore gift wrapping
          </Link>
          <details>
            <summary>Materials and care</summary>
            <p>
              {tone(p.id)} describes the colour of this generated design study.
              Materials and stone specifications are unverified.{" "}
              <Link className="line" href="/jewellery-care">
                Care guide
              </Link>
            </p>
          </details>
          {p.provenance && (
            <details>
              <summary>Provenance</summary>
              <p>{Object.values(p.provenance).join(" · ")}</p>
            </details>
          )}
          <details>
            <summary>Presentation</summary>
            <img
              loading="lazy"
              src={picture("gift")}
              alt="Ivory BELZARELLE packaging with black satin ribbon"
            />
          </details>
        </>
      )}
    </div>
  );
}
export function Gallery({ p }: { p: Product }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, set] = useState(false);
  return (
    <div className="gallery">
      {[false, true].map((v, i) => (
        <button
          key={i}
          aria-label={"Zoom image " + (i + 1)}
          onClick={() => {
            set(v);
            dialog.current?.showModal();
          }}
        >
          <Art p={p} alt={v} eager />
          <Maximize2 />
        </button>
      ))}
      <dialog
        ref={dialog}
        className="zoom"
        aria-label={p.name + " enlarged"}
        data-lenis-prevent
      >
        <button
          className="icon close"
          onClick={() => dialog.current?.close()}
          aria-label="Close zoom"
        >
          <X />
        </button>
        <button
          onClick={() => set(!zoom)}
          aria-label="Change magnification"
          className={zoom ? "magnify" : ""}
        >
          <img src={picture(p.id)} alt={p.name} />
        </button>
      </dialog>
    </div>
  );
}
export function Bag({
  drawer = false,
  review = false,
}: {
  drawer?: boolean;
  review?: boolean;
}) {
  const { lines, change } = useShop();
  const reduced = useReducedMotion();
  if (!lines.length) return <Empty>Your bag is empty</Empty>;
  return (
    <div className="bagList">
      <AnimatePresence initial={false}>
        {lines.map(({ id, qty, variant, gift }) => {
          const p = commerce.lookup(id);
          return (
            <motion.div
              className="bagItem"
              key={[id, variant, gift?.group].join("-")}
              layout={!reduced}
              transition={spring}
              exit={reduced ? undefined : { opacity: 0, x: 20 }}
            >
              <Link href={productUrl(p)}>
                <Art p={p} />
              </Link>
              <div className="grow">
                <Link href={productUrl(p)}>
                  <h3>{p.name}</h3>
                </Link>
                <small>
                  {variant} · {money(p.price)}
                </small>
                {gift && (
                  <div className="giftDetails">
                    <p>
                      {gift.box}{" "}
                      {gift.wrap ? "· " + gift.ribbon + " ribbon" : ""}
                    </p>
                    {gift.message && <blockquote>“{gift.message}”</blockquote>}
                    <p>
                      {gift.receipt ? "Price-free receipt" : "No gift receipt"}
                    </p>
                    <p>
                      {gift.wrap
                        ? "Wrapping +" + money(gift.charge) + " each"
                        : "Without gift wrap"}
                    </p>
                  </div>
                )}
                {review ? (
                  <p>Quantity {qty}</p>
                ) : (
                  <div className="quantity">
                    <button
                      aria-label={"Decrease " + p.name}
                      onClick={() => change(id, variant, -1, false, gift)}
                    >
                      <Minus size={14} />
                    </button>
                    <motion.span
                      key={qty}
                      initial={reduced ? false : { opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {qty}
                    </motion.span>
                    <button
                      disabled={qty === 99}
                      aria-label={"Increase " + p.name}
                      onClick={() => change(id, variant, 1, false, gift)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                )}
              </div>
              <div className="text-right">
                {money((p.price + (gift?.charge ?? 0)) * qty)}
                {!review && (
                  <div>
                    <button
                      className="line"
                      onClick={() => change(id, variant, -qty, false, gift)}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
      <div className="flex justify-between py-6">
        <b>Subtotal</b>
        <b>{money(commerce.subtotal(lines))}</b>
      </div>
      <p className="note">{demo}</p>
      {!review && (
        <>
          <Link className="btn w-full" href="/checkout">
            Checkout <ArrowRight />
          </Link>
          {drawer && (
            <Link href="/bag" className="line mt-6">
              View shopping bag
            </Link>
          )}
        </>
      )}
    </div>
  );
}
export function Checkout() {
  const count = useShop((s) => s.lines.length);
  const [review, set] = useState(false);
  if (!count) return <Empty>Your bag is empty</Empty>;
  return (
    <div className="checkout">
      <div>
        <h2>Delivery details</h2>
        <p>
          Demo only. Use fictional details. Nothing is sent, saved or charged.
        </p>
        <form
          autoComplete="off"
          onChange={() => set(false)}
          onSubmit={(e) => {
            e.preventDefault();
            set(true);
          }}
        >
          {[
            "Email",
            "Full name",
            "Street address",
            "City",
            "Postal code",
            "Country or region",
          ].map((l, i) => (
            <label key={l}>
              {l}
              <input
                required
                type={!i ? "email" : "text"}
                pattern={!i ? ".+@.+[.].+" : ".*\\S.*"}
                maxLength={100}
              />
            </label>
          ))}
          <button className="btn">
            Review details <ArrowRight />
          </button>
          {review && (
            <p role="status">
              Details validated for this preview. No order was placed. Payments
              are disabled.
            </p>
          )}
        </form>
      </div>
      <div>
        <h2>Order summary</h2>
        <Bag review />
        <Link href="/bag" className="line">
          Edit bag
        </Link>
      </div>
    </div>
  );
}
