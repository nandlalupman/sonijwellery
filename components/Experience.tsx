"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  useLayoutEffect,
  useRef,
  useState,
  useEffect,
  Component,
  ReactNode,
} from "react";
import { ArrowLeft, ArrowRight, Plus, Minus, RotateCcw } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  products,
  productUrl,
  collections,
  collectionUrl,
  picture,
} from "@/lib/catalogue";
import { Art } from "./Shop";
gsap.registerPlugin(ScrollTrigger);
const Studio = dynamic(() => import("./Studio"), { ssr: false });
export function Reveals() {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", () => {
      document.querySelectorAll(".photo").forEach((photo) => {
        gsap.from(photo, {
          clipPath: "inset(0 0 100% 0)",
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: photo, start: "top 94%", once: true },
        });
      });
    });
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(frame);
      mm.revert();
    };
  }, []);
  return null;
}
function useStage(draw: (n: number, el: HTMLElement) => void) {
  const ref = useRef<HTMLElement>(null);
  const action = useRef(draw);
  useLayoutEffect(() => {
    action.current = draw;
  });
  useLayoutEffect(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width:901px) and (prefers-reduced-motion:no-preference)",
      () => {
        el.classList.add("staged");
        const render = (t: ScrollTrigger) => action.current(t.progress, el);
        const trigger = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          onUpdate: render,
          onRefresh: render,
        });
        render(trigger);
        return () => {
          el.classList.remove("staged");
          el.querySelectorAll("[data-stage]").forEach((e) =>
            e.removeAttribute("style"),
          );
        };
      },
    );
    return () => mm.revert();
  }, []);
  return ref;
}
const orbitItems = [0, 1, 2, 3, 4, 5, 8, 9].map((i) => products[i]);
export function Orbit() {
  const [focus, set] = useState(0);
  const root = useStage((n, el) => {
    const spin = n * 5;
    set(Math.round(spin));
    el.querySelectorAll<HTMLElement>(".orbitItem").forEach((a, i) => {
      const t = ((i - spin) * Math.PI) / 4,
        z = Math.cos(t);
      const x = Math.sin(t) * 34,
        y = z * 29;
      a.style.transform =
        "translate(-50%,-50%) translate(" +
        x +
        "vw," +
        y +
        "vh) rotateY(" +
        Math.sin(t) * -38 +
        "deg) scale(" +
        (0.7 + 0.21 * z + 0.34 * Math.pow(Math.max(z, 0), 10)) +
        ")";
      a.style.zIndex = String(Math.round(z * 10) + 11);
    });
  });
  const c = collections.find((c) => c.ids.includes(orbitItems[focus].id))!;
  return (
    <section
      ref={root}
      className="orbit"
      id="orbit"
      onPointerMove={(e) => {
        if (
          e.currentTarget.classList.contains("staged") &&
          e.pointerType === "mouse"
        )
          e.currentTarget.style.setProperty(
            "--lean",
            (e.clientX / innerWidth - 0.5) * 8 + "deg",
          );
      }}
    >
      <div className="pin">
        <div className="orbitTitle">
          <p className="micro">Explore the collections</p>
          <h2>{c.name}</h2>
          <Link className="line" href={collectionUrl(c.id)}>
            Discover collection
          </Link>
        </div>
        <div
          className="orbitRail"
          onScroll={(e) => {
            const el = e.currentTarget;
            if (
              el.scrollWidth > el.clientWidth &&
              !root.current?.classList.contains("staged")
            )
              set(
                Math.min(
                  7,
                  Math.round(el.scrollLeft / el.children[0].clientWidth),
                ),
              );
          }}
        >
          {orbitItems.map((p) => (
            <Link
              data-stage
              className="orbitItem"
              key={p.id}
              href={productUrl(p)}
            >
              <img loading="lazy" src={picture(p.id || "0-sm")} alt={p.name} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Archive() {
  const root = useStage((n, el) => {
    const rail = el.querySelector<HTMLElement>(".archiveRail")!;
    rail.style.transform =
      "translateX(" + -n * (rail.scrollWidth - rail.clientWidth) + "px)";
    Array.from(rail.children).forEach((link, i) => {
      (link as HTMLElement).style.scale = String(
        1 - Math.min(1, Math.abs(i - 1 - 4 * n)) * 0.08,
      );
    });
  });
  function step(direction: number) {
    const el = root.current!,
      rail = el.querySelector<HTMLElement>(".archiveRail")!;
    if (el.classList.contains("staged")) {
      const distance = el.offsetHeight - innerHeight;
      const pos = -el.getBoundingClientRect().top;
      window.scrollTo({
        top:
          scrollY -
          pos +
          Math.min(distance, Math.max(0, pos + (direction * distance) / 4)),
        behavior: "smooth",
      });
    } else
      rail.scrollBy({
        left: direction * rail.children[0].clientWidth,
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  return (
    <section className="archive" ref={root}>
      <div className="pin">
        <div className="sectionTitle">
          <h2>
            Objects of <em>Desire</em>
          </h2>
          <div className="flex gap-2">
            {[-1, 1].map((d) => (
              <button
                key={d}
                className="round"
                aria-label={d === 1 ? "Next object" : "Previous object"}
                onClick={() => step(d)}
              >
                {d === 1 ? <ArrowRight /> : <ArrowLeft />}
              </button>
            ))}
          </div>
        </div>
        <div className="archiveRail" data-stage>
          {products.slice(3).map((p, i) => (
            <Link
              data-stage
              href={productUrl(p)}
              key={p.id}
              onFocus={() => {
                const el = root.current!;
                if (
                  el.classList.contains("staged") &&
                  el.matches(":has(:focus-visible)")
                )
                  window.scrollTo(
                    0,
                    scrollY +
                      el.getBoundingClientRect().top +
                      Math.min(1, Math.max(0, (i - 1) / 4)) *
                        (el.offsetHeight - innerHeight),
                  );
              }}
            >
              <Art p={p} />
              <span className="micro">{p.category}</span>
              <h3>{p.name}</h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Craft() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width:901px) and (prefers-reduced-motion:no-preference)",
      () => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ref.current,
              start: "top 70%",
              end: "bottom bottom",
              scrub: 0.45,
            },
          })
          .fromTo(
            ref.current,
            { backgroundColor: "#f6f1e8", color: "#29221d" },
            { backgroundColor: "#29221d", color: "#f6f1e8" },
          )
          .from(".chapter hr", { scaleX: 0, transformOrigin: "left" })
          .to(".craftImage:first-child", { scale: 1.2 }, 0)
          .from(".craftImage:last-child", { opacity: 0, scale: 1.15 })
          .from(".chapter p", { y: 20, opacity: 0, stagger: 0.3 });
      },
      ref,
    );
    return () => mm.revert();
  }, []);
  return (
    <section className="craft" ref={ref}>
      <div className="pin">
        <div className="craftImages">
          {["sketch", "relief"].map((key) => (
            <img
              className="craftImage"
              loading="lazy"
              key={key}
              src={picture(key)}
              alt={
                key === "sketch"
                  ? "Pencil studies of a ring"
                  : "Leaf ornament in relief"
              }
            />
          ))}
        </div>
        <div className="chapter">
          <span className="micro">Our World</span>
          <h2>
            The Art of <em>Timelessness</em>
          </h2>
          <hr />
          <p>
            Inspired by the elegance of another era. Reimagined for the
            individuality of today.
          </p>
          <p>Every detail tells a story.</p>
          <Link className="line" href="/about">
            About BELZARELLE
          </Link>
        </div>
      </div>
    </section>
  );
}
class Fallback extends Component<{ children: ReactNode; fail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const finishes = ["Antique gold", "Champagne gold", "Rose gold", "Silver"];
const colors = ["#daa451", "#efcf98", "#df9d83", "#dce1e7"];
export function Atelier({ initial = 0 }: { initial?: number }) {
  const [active, set] = useState(false),
    [failed, fail] = useState(false),
    [ready, loaded] = useState(false);
  const [finish, change] = useState(initial),
    [zoom, scale] = useState(1),
    [reset, key] = useState(0);
  const ref = useRef<HTMLElement>(null),
    progress = useRef(0.5);
  useEffect(() => {
    const el = ref.current!;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const gl = document.createElement("canvas").getContext("webgl2");
          if (gl) {
            gl.getExtension("WEBGL_lose_context")?.loseContext();
            set(true);
          } else fail(true);
          watcher.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    watcher.observe(el);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", () => {
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (t) => {
          progress.current = t.progress;
        },
      });
    });
    return () => {
      watcher.disconnect();
      mm.revert();
    };
  }, []);
  return (
    <section className="atelier" ref={ref}>
      <div className="studio">
        {(!ready || failed) && (
          <img
            className="fallback"
            loading="lazy"
            src={picture("0-sm")}
            alt="Aurelia ring design"
          />
        )}
        {active && !failed && (
          <Fallback fail={() => fail(true)}>
            <Studio
              color={colors[finish]}
              zoom={zoom}
              reset={reset}
              progress={progress}
              ready={loaded}
            />
          </Fallback>
        )}
        {ready && !failed && (
          <div className="tools">
            <button
              className="round"
              aria-label="Zoom out"
              onClick={() => scale(Math.max(0.7, zoom - 0.15))}
            >
              <Minus />
            </button>
            <button
              className="round"
              aria-label="Reset view"
              onClick={() => {
                key(reset + 1);
                scale(1);
              }}
            >
              <RotateCcw />
            </button>
            <button
              className="round"
              aria-label="Zoom in"
              onClick={() => scale(Math.min(1.6, zoom + 0.15))}
            >
              <Plus />
            </button>
          </div>
        )}
      </div>
      <div className="chapter">
        <span className="micro">Interactive study</span>
        <h2>
          The Jewellery <em>Atelier</em>
        </h2>
        <p>
          {failed
            ? "Static image preview. Interactive rendering is unavailable on this device."
            : ready
              ? "Drag to rotate the ring. Select a finish to study how light moves across its surface."
              : "Preparing the interactive ring…"}
        </p>
        {ready && !failed && (
          <>
            <div className="swatches">
              {colors.map((color, i) => (
                <button
                  key={color}
                  style={{ background: color }}
                  aria-pressed={i === finish}
                  aria-label={finishes[i]}
                  onClick={() => change(i)}
                />
              ))}
            </div>
            <p aria-live="polite">{finishes[finish]}</p>
          </>
        )}
        <small>
          Demonstration model and finishes only. These options are unavailable
          for purchase.
        </small>
      </div>
    </section>
  );
}
export function Unwrap() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion:no-preference)",
      () => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ref.current,
              start: "top 78%",
              end: "center 48%",
              scrub: 0.45,
            },
          })
          .from(".lid", { rotateX: 0, duration: 1 })
          .from(".boxBase > img", { y: 22, scale: 0.78, duration: 0.6 }, 0.38);
      },
      ref,
    );
    return () => mm.revert();
  }, []);
  return (
    <section className="unwrap" ref={ref}>
      <div className="package">
        <div className="boxBase">
          <img
            src={picture(7)}
            alt="Notte ring in a black presentation box"
            loading="lazy"
          />
          <div className="lid">
            <img loading="lazy" src="/images/monogram.png" alt="BZ" />
          </div>
        </div>
      </div>
      <div className="chapter">
        <span className="micro">The signature box</span>
        <h2>
          An Experience Worth <em>Unwrapping.</em>
        </h2>
        <img
          loading="lazy"
          src={picture("gift")}
          alt="Black satin ribbon and ivory stationery"
        />
      </div>
    </section>
  );
}
