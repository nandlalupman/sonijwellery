"use client";
import { useEffect, useState, useRef, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  ChevronDown,
  ArrowRight,
  X,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";
import { careLinks, shopLinks, worldLinks, social } from "@/lib/content";
import {
  collections,
  collectionUrl,
  productUrl,
  picture,
  commerce,
  demo,
} from "@/lib/catalogue";
import { useShop } from "@/lib/store";
import { Bag, Buy, SearchForm } from "./Shop";
gsap.registerPlugin(ScrollTrigger, CustomEase);
CustomEase.create("silk", "0.22,0.7,0.18,1");
function Links({ links }: { links: Record<string, string> }) {
  return (
    <>
      {Object.entries(links).map(([path, title]) => (
        <Link key={path} href={path}>
          {title}
        </Link>
      ))}
    </>
  );
}
function Word() {
  return (
    <img
      width="580"
      height="104"
      className="word"
      src="/images/wordmark.png"
      alt="BELZARELLE"
    />
  );
}
export function Shell() {
  const path = usePathname();
  const { panel, show, lines, saved } = useShop();
  const [solid, set] = useState(false);
  useEffect(() => {
    useShop.persist.rehydrate();
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference) and (pointer:fine)", () => {
      const lenis = new Lenis({
        autoRaf: true,
        anchors: true,
        lerp: 0.16,
        prevent: (node) => node.tagName === "DIALOG",
      });
      lenis.on("scroll", ScrollTrigger.update);
      return () => lenis.destroy();
    });
    const update = () => set(scrollY > 48);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      mm.revert();
      window.removeEventListener("scroll", update);
    };
  }, []);
  useLayoutEffect(() => {
    if (useShop.getState().panel !== null) show(null);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", () => {
      if (path !== "/")
        gsap.from("main", { opacity: 0, duration: 0.38, ease: "silk" });
      gsap.from("footer .word", {
        clipPath: "inset(0 0 100% 0)",
        duration: 1,
        ease: "silk",
        scrollTrigger: { trigger: "footer .word", start: "top 98%" },
      });
    });
    const refresh = () => ScrollTrigger.refresh();
    const frame = requestAnimationFrame(refresh);
    return () => {
      mm.revert();
      cancelAnimationFrame(frame);
    };
  }, [path, show]);
  const n = lines.reduce((total, l) => total + l.qty, 0);
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header
        className={(solid ? "solid " : "") + (path === "/" ? "home" : "")}
      >
        <nav aria-label="Boutique">
          <button
            className="icon mobile"
            onClick={() => show("menu")}
            aria-label="Menu"
          >
            <Menu />
          </button>
          <button
            className="desktop navText"
            onClick={() => show("collections")}
          >
            Collections <ChevronDown />
          </button>
          <Link className="desktop navText" href="/new-arrivals">
            New Arrivals
          </Link>
          <Link className="desktop navText" href="/antique-edit">
            Antique Edit
          </Link>
        </nav>
        <Link href="/" className="brand">
          <Word />
        </Link>
        <nav aria-label="Shopping">
          <button
            className="desktop navText worldBtn"
            onClick={() => show("world")}
          >
            Our World <ChevronDown />
          </button>
          <button
            className="icon"
            aria-label="Search"
            onClick={() => show("search")}
          >
            <Search />
          </button>
          <Link
            className="icon desktop"
            href="/wishlist"
            aria-label={"Wishlist, " + saved.length}
          >
            <Heart />
            {!!saved.length && <i />}
          </Link>
          <button
            className="icon"
            aria-label={"Shopping bag, " + n}
            onClick={() => show("bag")}
          >
            <ShoppingBag />
            {n > 0 && <b>{n}</b>}
          </button>
        </nav>
      </header>
      {panel !== null && <Overlay panel={panel} />}
    </>
  );
}
function Overlay({
  panel,
}: {
  panel: NonNullable<ReturnType<typeof useShop.getState>["panel"]>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [q, set] = useState("");
  const close = () => useShop.getState().show(null);
  const mega = panel === "collections" || panel === "world";
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    if (panel === "search") el.querySelector("input")?.focus();
    else el.querySelector("button")?.focus();
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", () => {
      gsap.from(el, {
        [mega ? "yPercent" : "xPercent"]: mega ? -100 : 100,
        duration: 0.46,
        ease: "silk",
      });
      gsap.from(el.querySelectorAll(".menuLinks a"), {
        y: 14,
        opacity: 0,
        stagger: 0.032,
        duration: 0.38,
        ease: "silk",
      });
    });
    el.scrollTop = 0;
    return () => {
      mm.revert();
      el.close();
    };
  }, [mega, panel]);
  const title =
    typeof panel === "number"
      ? "Quick view"
      : {
          menu: "Menu",
          collections: "Collections",
          world: "Our World",
          search: "Search",
          bag: "Shopping Bag",
        }[panel];
  const results = commerce.list("", q);
  return (
    <dialog
      ref={ref}
      className={mega ? "mega" : "drawer"}
      data-lenis-prevent
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current || (e.target as Element).closest("a"))
          close();
      }}
    >
      <div className="panel">
        <button className="icon close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {typeof panel === "number" ? (
          <>
            <p className="micro">{demo}</p>
            <Buy quick p={commerce.lookup(panel)} />
          </>
        ) : panel === "bag" ? (
          <>
            <h2>{title}</h2>
            <Bag drawer />
          </>
        ) : panel === "search" ? (
          <>
            <h2>Search</h2>
            <SearchForm onChange={set} />
            <p className="micro">
              {q ? results.length + " results" : "Selected pieces"}
            </p>
            {results.slice(0, 5).map((p) => (
              <Link href={productUrl(p)} className="result" key={p.id}>
                <img src={picture(p.id || "0-sm")} alt="" />
                {p.name}
                <ArrowRight />
              </Link>
            ))}
            {results.length ? (
              <Link
                className="line"
                href={"/search?q=" + encodeURIComponent(q)}
              >
                See all results
              </Link>
            ) : (
              <p>Try another piece or collection.</p>
            )}
          </>
        ) : (
          <>
            <div className="menuLinks">
              {panel !== "world" && (
                <>
                  <div>
                    <Links links={shopLinks} />
                    {panel === "menu" && <Link href="/wishlist">Wishlist</Link>}
                  </div>
                  <div>
                    <Link href="/collections" className="micro">
                      Collections
                    </Link>
                    {collections.map((c) => (
                      <Link key={c.id} href={collectionUrl(c.id)}>
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </>
              )}
              {panel !== "collections" && (
                <div>
                  <Links links={worldLinks} />
                  <Link href="/contact">Contact</Link>
                </div>
              )}
            </div>
            <Link href={panel === "world" ? "/journal" : "/antique-edit"}>
              <img
                className="feature"
                src={picture(panel === "world" ? "sketch" : "portrait")}
                alt={panel === "world" ? "Journal" : "Antique Edit"}
              />
            </Link>
          </>
        )}
      </div>
    </dialog>
  );
}
export function Footer() {
  const [message, status] = useState("");
  return (
    <footer>
      <div className="footerCols">
        <div>
          <img className="mono" src="/images/monogram.png" alt="BZ" />
          <h3>Letters from BELZARELLE</h3>
          <form
            className="searchForm"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              status("Subscribing…");
              try {
                const r = await fetch("/api/newsletter", {
                  method: "POST",
                  body: JSON.stringify({
                    email: new FormData(form).get("email"),
                  }),
                });
                status(
                  r.ok
                    ? "Subscription request received."
                    : r.status === 503
                      ? "Subscriptions are unavailable in this preview."
                      : "Please try again later.",
                );
                if (r.ok) form.reset();
              } catch {
                status("Please check your connection.");
              }
            }}
          >
            <input
              type="email"
              required
              aria-label="Newsletter email"
              placeholder="Email address"
              name="email"
            />
            <button className="icon" aria-label="Subscribe">
              <ArrowRight />
            </button>
          </form>
          <p role="status">{message}</p>
        </div>
        <div>
          <h4>Collections</h4>
          <Links links={shopLinks} />
          <Link href="/collections">All collections</Link>
        </div>
        <div>
          <h4>Our World</h4>
          <Links links={worldLinks} />
          {social && <a href={social}>Instagram</a>}
        </div>
        <div>
          <h4>Customer care</h4>
          <Links links={careLinks} />
        </div>
      </div>
      <Link href="/">
        <Word />
      </Link>
      <div className="legal">
        <span>© BELZARELLE · Generated concepts and demo catalogue</span>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
      </div>
    </footer>
  );
}
