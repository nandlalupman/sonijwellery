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
import { useShop } from "@/lib/store";
import {
  commerce,
  money,
  Product,
  picture,
  categories,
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
    <div className={"art" + (alt ? " detail" : "")}>
      <img
        loading={eager ? "eager" : "lazy"}
        src={picture(p.id === 0 && !eager ? "0-sm" : p.id)}
        alt={p.name + (alt ? " detail" : "")}
      />
    </div>
  );
}
export function Cards({ items }: { items: Product[] }) {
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
        </article>
      ))}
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
      duration: 0.42,
      ease: "power2.out",
      absoluteOnLeave: true,
    });
    before.current = null;
    return () => {
      anim.kill();
    };
  }, [cat, limit, sort]);
  const list = commerce
    .list(path, path === "/search" ? q : "")
    .filter(
      (p) =>
        (path != "/wishlist" || saved.includes(p.id)) &&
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
          {[500, 800, 1200].map((v) => (
            <option key={v} value={v}>
              Up to {money(v)}
            </option>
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
        <span aria-live="polite">
          {list.length} {list.length === 1 ? "piece" : "pieces"}
        </span>
      </div>
      {list.length ? (
        <Cards items={list} />
      ) : (
        <div className="empty">
          <h2>No pieces found</h2>
          <button
            className="line"
            onClick={() => {
              setCat("");
              setLimit("");
              setSort("");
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
      <Listing path={path} />
    </Suspense>
  );
}
export function Buy({ p, quick = false }: { p: Product; quick?: boolean }) {
  const [variant, set] = useState(p.variants.length === 1 ? p.variants[0] : "");
  const [warn, error] = useState(false);
  const group = collections.find((c) => c.ids.includes(p.id))!;
  const Title = quick ? "h2" : "h1";
  const full = useShop((s) =>
    s.lines.some((l) => l.id === p.id && l.variant === variant && l.qty === 99),
  );
  return (
    <div className="purchase">
      {quick && <Art p={p} eager />}
      <Link className="micro" href={collectionUrl(group.id)}>
        {group.name}
      </Link>
      <Title>{p.name}</Title>
      <p>
        {money(p.price)} <small> · Sample price</small>
      </p>
      <p>{p.description}</p>
      {p.variants.length > 1 && (
        <fieldset>
          <legend>
            {p.category === "Necklaces" ? "Length" : "Size"}{" "}
            {p.category === "Rings" && " (EU)"}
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
          {p.category !== "Necklaces" && (
            <details>
              <summary>Size guide</summary>
              <p>
                {p.category === "Rings"
                  ? "Match the inner circumference of a well-fitting ring in millimetres to the EU number. For example, 52 mm corresponds to EU 52."
                  : "Sample wrist measurements are 14–15 cm for Small, 16–17 cm for Medium and 18–19 cm for Large."}
              </p>
            </details>
          )}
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
          <details>
            <summary>Materials and care</summary>
            <p>
              Generated design study. Materials and stone specifications are
              unverified.{" "}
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
  if (!lines.length) return <Empty>Your bag is empty</Empty>;
  return (
    <div className="bagList">
      {lines.map(({ id, qty, variant }) => {
        const p = commerce.lookup(id);
        return (
          <div className="bagItem" key={id + variant}>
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
              {review ? (
                <p>Quantity {qty}</p>
              ) : (
                <div className="quantity">
                  <button
                    aria-label={"Decrease " + p.name}
                    onClick={() => change(id, variant, -1)}
                  >
                    <Minus size={14} />
                  </button>
                  {qty}
                  <button
                    disabled={qty === 99}
                    aria-label={"Increase " + p.name}
                    onClick={() => change(id, variant, 1)}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              )}
            </div>
            <div className="text-right">
              {money(p.price * qty)}
              {!review && (
                <div>
                  <button
                    className="line"
                    onClick={() => change(id, variant, -qty)}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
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
