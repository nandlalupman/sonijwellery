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
import { largeMotion, choreography, onApproach } from "@/lib/motion";
import { arrive, useTransitions } from "./Transitions";
import Lenis from "lenis";
import { Contact } from "./Contact";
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
import {
  destinations,
  types,
  occasions,
  flagship,
  edits,
  finishes,
  styles,
  suggestions,
} from "@/lib/discovery";
import { motion, useReducedMotion } from "motion/react";
import { spring } from "@/lib/motion";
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
      src="/images/belzarelle.svg"
      alt="BELZARELLE"
    />
  );
}
const classic = Object.fromEntries(
  collections.map((c) => [
    collectionUrl(c.id),
    { name: c.name, image: picture(c.image) },
  ]),
);
const catalogueLinks = { ...destinations, ...classic };
const shopColumns = [
  { title: "Shop by jewellery", paths: Object.keys(types) },
  { title: "Shop by occasion", paths: Object.keys(occasions) },
  {
    title: "Shop by collection",
    paths: [
      ...Object.keys(flagship),
      ...Object.keys(edits),
      ...Object.keys(classic),
    ],
  },
  { title: "Shop by material", paths: Object.keys(finishes) },
];
function Discovery({ mobile }: { mobile: boolean }) {
  const [featured, feature] = useState("/wedding");
  const image = catalogueLinks[featured].image;
  function item(path: string) {
    return (
      <Link
        prefetch={false}
        key={path}
        href={path}
        onFocus={() => feature(path)}
        onPointerEnter={() => feature(path)}
      >
        {catalogueLinks[path].name}
      </Link>
    );
  }
  const art = (
    <Link href={featured} className="navCampaign" prefetch={false}>
      <img key={image} src={image} alt="" />
      <span>
        {catalogueLinks[featured].name}
        <ArrowRight size={18} />
      </span>
    </Link>
  );
  const browsable = [
    ...shopColumns,
    { title: "Shop by style", paths: Object.keys(styles) },
  ];
  return (
    <nav className="exploreNav" aria-label="Discover jewellery">
      <div className="directLinks">
        <Link href="/jewellery">All Jewellery</Link>
        <Link
          href="/gifting"
          onFocus={() => feature("/gifting")}
          onPointerEnter={() => feature("/gifting")}
        >
          Gifting
        </Link>
        <Link
          href="/wedding"
          onFocus={() => feature("/wedding")}
          onPointerEnter={() => feature("/wedding")}
        >
          Wedding
        </Link>
        <Link
          href="/lookbook"
          onFocus={() => feature("/lookbook")}
          onPointerEnter={() => feature("/lookbook")}
        >
          Lookbook
        </Link>
        {mobile && (
          <>
            <Link href="/new-arrivals">New Arrivals</Link>
            <Link href="/wishlist">Wishlist</Link>
          </>
        )}
      </div>
      {mobile ? (
        <>
          {browsable.map(({ title, paths }) => (
            <details key={title}>
              <summary>{title}</summary>
              {paths.map(item)}
            </details>
          ))}
          <details>
            <summary>Our World</summary>
            <Links links={worldLinks} />
            <Link href="/contact">Contact</Link>
          </details>
          <Link href="/collections">All collections</Link>
          <Link href="/antique-edit">Antique Edit</Link>
          {art}
        </>
      ) : (
        <div className="navColumns">
          {shopColumns.map(({ title, paths }, index) => (
            <div key={title}>
              <h3>{title}</h3>
              {paths.slice(0, 9).map(item)}
              {paths.length > 9 && (
                <details>
                  <summary>View more</summary>
                  {paths.slice(9).map(item)}
                </details>
              )}
              {index === 2 && (
                <Link className="line" href="/collections">
                  All collections
                </Link>
              )}
              {index === 3 && (
                <>
                  <p className="note">
                    Colours and effects shown in our design studies.
                  </p>
                  <details>
                    <summary>Shop by style</summary>
                    {Object.keys(styles).map(item)}
                  </details>
                </>
              )}
            </div>
          ))}
          {art}
        </div>
      )}
    </nav>
  );
}
export function Shell() {
  const path = usePathname();
  useTransitions(path);
  const { panel, show, lines, saved } = useShop();
  const [solid, set] = useState(false);
  useEffect(() => {
    useShop.persist.rehydrate();
    const mm = gsap.matchMedia();
    mm.add(largeMotion, () => {
      const lenis = new Lenis({
        autoRaf: false,
        anchors: true,
        lerp: choreography.lerp,
        wheelMultiplier: choreography.wheelMultiplier,
        prevent: (node) => node.tagName === "DIALOG",
      });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => {
        // Respect navigation, keyboard jumps and gallery seeks during wheel inertia.
        if (
          lenis.isScrolling === "smooth" &&
          Math.abs(lenis.actualScroll - lenis.animatedScroll) > 2
        )
          lenis.reset();
        lenis.raf(t * 1000);
      };
      gsap.ticker.add(tick, false, true);
      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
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
    });
    const footer = document.querySelector("footer .word");
    const stop =
      footer &&
      onApproach(footer, () => {
        const enter = gsap.matchMedia();
        enter.add("(prefers-reduced-motion:no-preference)", () => {
          gsap.from(footer, {
            clipPath: "inset(0 0 100% 0)",
            duration: 1,
            ease: "silk",
            scrollTrigger: { trigger: "footer .word", start: "top 98%" },
          });
        });
        return () => enter.revert();
      });
    let active = true,
      timer = 0;
    const refresh = () => {
      if (!active) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 110);
    };
    const main = document.querySelector("main")!;
    const observer = new ResizeObserver(refresh);
    observer.observe(main);
    document.fonts.ready.then(refresh);
    window.addEventListener("orientationchange", refresh);

    const frame = requestAnimationFrame(refresh);
    return () => {
      active = false;
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("orientationchange", refresh);

      stop?.();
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
          <Link className="desktop navText expandedNav" href="/gifting">
            Gifting
          </Link>
        </nav>
        <Link href="/" className="brand">
          <Word />
        </Link>
        <nav aria-label="Shopping">
          <Link className="desktop navText expandedNav" href="/wedding">
            Wedding
          </Link>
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
  const reduced = useReducedMotion();
  const close = () => useShop.getState().show(null);
  const mega = panel === "collections" || panel === "world";
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    if (panel === "search") el.querySelector("input")?.focus();
    else el.querySelector("button")?.focus();
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", () => {
      if (typeof panel === "number") arrive("quick");
      const links = el.querySelectorAll(".menuLinks a,.directLinks a");
      if (!links.length) return;
      gsap.from(links, {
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
    <motion.dialog
      ref={ref}
      initial={
        reduced || typeof panel === "number"
          ? false
          : mega
            ? { y: "-100%" }
            : { x: "100%" }
      }
      animate={{ x: 0, y: 0 }}
      transition={spring}
      className={mega ? "mega" : "drawer"}
      data-lenis-prevent
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current || (e.target as Element).closest("a"))
          close();
      }}
    >
      <div
        className={
          "panel" +
          (panel === "menu" || panel === "collections" ? " discoveryPanel" : "")
        }
      >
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
            {q.trim() && (
              <div className="searchEdits">
                {suggestions(q).map(([path, d]) => (
                  <Link key={path} href={path}>
                    {d.name}
                    <ArrowRight size={15} />
                  </Link>
                ))}
              </div>
            )}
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
        ) : panel === "world" ? (
          <>
            <div className="menuLinks">
              <div>
                <Links links={worldLinks} />
                <Link href="/lookbook">Lookbook</Link>
                <Link href="/contact">Contact</Link>
              </div>
            </div>
            <Link href={panel === "world" ? "/journal" : "/antique-edit"}>
              <img
                className="feature"
                src={picture(panel === "world" ? "sketch" : "portrait")}
                alt={panel === "world" ? "Journal" : "Antique Edit"}
              />
            </Link>
          </>
        ) : (
          <Discovery mobile={panel === "menu"} />
        )}
      </div>
    </motion.dialog>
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
          <Link href="/wedding">The Wedding Atelier</Link>
          <Link href="/gifting">Gifting</Link>
          <Link href="/collections">All collections</Link>
        </div>
        <div>
          <h4>Our World</h4>
          <Links links={worldLinks} />
          <Link href="/lookbook">Lookbook</Link>
          {social && <a href={social}>Instagram</a>}
        </div>
        <div>
          <h4>Customer care</h4>
          <Links links={careLinks} />
          <Contact />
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
