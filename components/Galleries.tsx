"use client";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  choreography as config,
  largeMotion,
  motionOK,
  tempo,
  restoreKey,
  onApproach,
} from "@/lib/motion";
import { products, productUrl, picture } from "@/lib/catalogue";
import { Art } from "./Shop";
import { folio, orbitPhotos, Plate, Viewer } from "./Folio";
gsap.registerPlugin(ScrollTrigger);
const curated = [0, 19, 5, 12, 8, 15, 3].map((i) => products[i]);
function Arrows({
  name,
  move,
}: {
  name: string;
  move: (direction: number) => void;
}) {
  return (
    <div className="flex gap-2">
      {[-1, 1].map((d) => (
        <button
          key={d}
          type="button"
          className="round"
          aria-label={(d === 1 ? "Next " : "Previous ") + name}
          onClick={() => move(d)}
        >
          {d === 1 ? <ArrowRight /> : <ArrowLeft />}
        </button>
      ))}
    </div>
  );
}
export function Archive() {
  const root = useRef<HTMLElement>(null),
    seek = useRef<(delta: number, index?: number) => void>(() => {});
  const [current, set] = useState(0);
  useLayoutEffect(() => {
    const el = root.current!,
      clip = el.querySelector<HTMLElement>(".railClip")!,
      rail = clip.firstElementChild as HTMLElement,
      cards = Array.from(rail.querySelectorAll("a")),
      meter = el.querySelector<HTMLElement>(".railProgress i")!;
    const mm = gsap.matchMedia();
    mm.add(
      {
        mapped: largeMotion + " and (min-height:620px)",
        all: "all",
        animate: motionOK,
      },
      (ctx) => {
        const mapped = ctx.conditions?.mapped,
          animate = ctx.conditions?.animate;
        el.classList.toggle("mapped", !!mapped);
        let travel = 0,
          step = 0,
          width = 0,
          cardWidth = 0,
          index = -1;
        const measure = () => {
          width = clip.clientWidth;
          travel = Math.max(0, rail.scrollWidth - width);
          step = cards[1].offsetLeft - cards[0].offsetLeft;
          cardWidth = cards[0].offsetWidth;
          if (mapped)
            el.style.height =
              innerHeight +
              Math.ceil(travel / config.railRatio + width * config.edgeHold) +
              "px";
        };
        const paint = (offset: number) => {
          const progress = travel ? gsap.utils.clamp(0, 1, offset / travel) : 0;
          meter.style.transform =
            "scaleX(" +
            (1 + progress * (cards.length - 1)) / cards.length +
            ")";
          const at = (offset + (width - cardWidth) / 2) / Math.max(1, step);
          const next =
            progress < 0.015
              ? 0
              : progress > 0.985
                ? cards.length - 1
                : gsap.utils.clamp(0, cards.length - 1, Math.round(at));
          if (index !== next) {
            index = next;
            set(next);
          }
          if (mapped)
            cards.forEach((card, i) => {
              const d = gsap.utils.clamp(-1, 1, i - at);
              card.style.setProperty(
                "--scale",
                String(1 - 0.046 * Math.abs(d)),
              );
              card.style.setProperty("--shift", -d * config.parallax + "px");
            });
        };
        measure();
        const native = () => paint(clip.scrollLeft);

        if (mapped) {
          clip.scrollLeft = 0;
          gsap.fromTo(
            rail,
            { x: 0 },
            {
              x: () => -travel,
              ease: "none",
              onUpdate() {
                paint(this.progress() * travel);
              },
              scrollTrigger: {
                trigger: el,
                start: "top top",
                end: () => "+=" + travel / config.railRatio,
                scrub: config.scrub,
                invalidateOnRefresh: true,
                onRefreshInit: measure,
                onRefresh(self) {
                  paint(self.progress * travel);
                },
              },
            },
          );
        } else {
          clip.addEventListener("scroll", native, { passive: true });
        }
        if (!mapped) native();
        seek.current = (delta, i) => {
          const offset = mapped
            ? Math.max(0, -el.getBoundingClientRect().top * config.railRatio)
            : clip.scrollLeft;
          const x = gsap.utils.clamp(
            0,
            travel,
            i === undefined
              ? (Math.round(offset / step) + delta) * step
              : i * step - (width - cardWidth) / 2,
          );
          if (mapped)
            window.scrollTo({
              top:
                scrollY + el.getBoundingClientRect().top + x / config.railRatio,
              behavior: "instant",
            });
          else
            clip.scrollTo({
              left: x,
              behavior: animate ? "smooth" : "instant",
            });
        };
        let frame = 0,
          disposed = false;
        const refresh = () => {
          if (disposed) return;
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            const previous = travel;
            measure();
            if (!mapped) native();
            else if (previous !== travel) ScrollTrigger.refresh();
          });
        };
        const observer = new ResizeObserver(refresh);
        observer.observe(clip);
        observer.observe(cards[0]);
        document.fonts.ready.then(refresh);
        const imgs = Array.from(rail.querySelectorAll("img")).filter(
          (img) => !img.complete,
        );
        imgs.forEach((img) =>
          img.addEventListener("load", refresh, { once: true }),
        );
        return () => {
          disposed = true;
          observer.disconnect();
          cancelAnimationFrame(frame);
          imgs.forEach((img) => img.removeEventListener("load", refresh));
          clip.removeEventListener("scroll", native);
          el.classList.remove("mapped");
          el.style.removeProperty("height");
          rail.style.removeProperty("transform");
          cards.forEach((c) => c.removeAttribute("style"));
        };
      },
    );
    return () => mm.revert();
  }, []);
  return (
    <section
      className="archive"
      ref={root}
      aria-label="Objects of Desire"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          const d = e.key === "ArrowRight" ? 1 : -1;
          if (
            e.target instanceof HTMLAnchorElement &&
            e.target.closest(".archiveRail")
          ) {
            const sibling =
              d === 1
                ? e.target.nextElementSibling
                : e.target.previousElementSibling;
            if (sibling instanceof HTMLElement)
              sibling.focus({ preventScroll: true });
          } else seek.current(d);
        }
      }}
    >
      <div className="pin">
        <a className="skip" href="#after-objects">
          Skip gallery
        </a>
        <div className="sectionTitle">
          <h2>
            Objects of <em>Desire</em>
          </h2>
          <Arrows name="object" move={(d) => seek.current(d)} />
        </div>
        <div className="railClip">
          <div className="archiveRail">
            {curated.map((p, i) => (
              <Link
                key={p.id}
                href={productUrl(p)}
                aria-current={i === current ? "true" : undefined}
                onFocus={(e) => {
                  if (e.target.matches(":focus-visible")) seek.current(0, i);
                }}
              >
                <Art p={p} />
                <span className="micro">{p.category}</span>
                <h3>{p.name}</h3>
              </Link>
            ))}
          </div>
        </div>
        <div className="railFoot">
          <span className="micro">
            0{current + 1} / 0{curated.length}
          </span>
          <div className="railProgress">
            <i />
          </div>
          <Link className="line" href="/jewellery">
            View Entire Collection
          </Link>
        </div>
      </div>
      <span id="after-objects" tabIndex={-1} />
    </section>
  );
}

const orbitItems = [0, 1, 2, 3, 4, 5, 8, 9].map((i) => products[i]);
const wheelTypes = [
  "Rings",
  "Necklaces",
  "Earrings",
  "Bracelets",
  "Bangles",
  "Pendants",
  "Sets",
  "Anklets",
  "Charms",
];
const categoryUrl = (index: number) =>
  "/type/" + wheelTypes[index].toLowerCase();
const wheelItems = [0, 19, 5, 12, 20, 8, 1, 16, 17].map((id) => products[id]);
const wheelWrap = gsap.utils.wrap(0, 9),
  pieceWrap = gsap.utils.wrap(0, 8),
  wheelDistance = gsap.utils.wrap(-4.5, 4.5),
  pieceDistance = gsap.utils.wrap(-4, 4);
export function Orbit({ wheel = false }: { wheel?: boolean }) {
  const itemsForMode = wheel ? wheelItems : orbitItems;
  const count = itemsForMode.length,
    wrap = wheel ? wheelWrap : pieceWrap,
    distance = wheel ? wheelDistance : pieceDistance;

  const [near, load] = useState(false);
  const [focus, set] = useState(0),
    [paused, pause] = useState(false),
    [speed, rate] = useState(1),
    [photos, mode] = useState(false),
    [preview, view] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null),
    controller = useRef<{ go: (i: number) => void; dragged: boolean }>({
      go: () => {},
      dragged: false,
    });
  useLayoutEffect(() => {
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load(true);
          nearby.disconnect();
        }
      },
      { rootMargin: "650px" },
    );
    nearby.observe(root.current!);
    const el = root.current!,
      rail = el.querySelector<HTMLElement>(".orbitRail")!,
      items = Array.from(rail.querySelectorAll<HTMLElement>(".orbitItem"));
    const mm = gsap.matchMedia();
    mm.add({ desktop: largeMotion, animate: motionOK, all: "all" }, (ctx) => {
      const { desktop, animate } = ctx.conditions!;
      let angle = Number(el.dataset.angle || 0),
        target = angle,
        velocity = 0,
        lean = 0,
        tilt = 0,
        drag = false,
        settling = false,
        last = 0,
        time = 0,
        hold = 0;
      const ctrl = controller.current;
      let w = 0,
        h = 0;
      // The original eight-piece orbit, with a separate short arc for touch.
      function render() {
        const index = wrap(Math.round(angle));
        if (el.dataset.front !== String(index)) {
          el.dataset.front = String(index);
          set(index);
        }
        el.dataset.angle = String(angle);
        items.forEach((item, i) => {
          const d = distance(i - angle),
            t = (d * 2 * Math.PI) / count,
            z = Math.cos(t);
          if (!desktop && Math.abs(d) >= 1.7) {
            if (item.style.visibility !== "hidden")
              item.style.visibility = "hidden";
            return;
          }
          const x = desktop
            ? Math.sin(t) * w * (wheel ? 0.403 : 0.382) + lean * z * 13
            : d * w * (wheel ? 0.443 : 0.54);
          const y = desktop
            ? z * h * (wheel ? 0.335 : 0.27) + tilt * z * 10
            : Math.min(2, d * d) * h * 0.16;
          const scale = desktop
            ? (wheel ? 0.89 : 0.81) +
              (wheel ? 0.13 : 0.21) * z +
              (wheel ? 0.14 : 0.18) * Math.pow(Math.max(0, z), 10)
            : 1 - Math.min(1, Math.abs(d)) * 0.32;
          item.style.transform =
            "translate(-50%,-50%) translate3d(" +
            x +
            "px," +
            y +
            "px," +
            (desktop ? z * 42 : 0) +
            "px) scale(" +
            scale +
            ")";
          if (desktop) item.style.zIndex = String(Math.round(z * 10) + 12);
          if (item.style.visibility !== "visible")
            item.style.visibility = "visible";
        });
      }
      const size = () => {
        w = rail.clientWidth;
        h = rail.clientHeight;
        render();
      };
      size();
      const resize = new ResizeObserver(size);
      resize.observe(rail);
      function go(i: number) {
        target = angle + distance(i - angle);
        settling = true;
        hold = performance.now() + 4800;
        if (!animate) {
          angle = target;
          render();
          settling = false;
        }
      }
      ctrl.go = go;
      function tick(_time: number, delta: number) {
        if (drag) return;
        const dt = Math.min(50, delta) / 1000;
        if (settling) {
          angle += (target - angle) * (1 - Math.exp(-8.5 * dt));
          if (Math.abs(target - angle) < 0.001) {
            settling = false;
            angle = target;
          }
        } else if (
          desktop &&
          el.dataset.play === "true" &&
          performance.now() > hold &&
          !el.matches(
            wheel
              ? ":has(.orbitItem:hover,.orbitCaption:hover,.wheelList:hover,:focus-visible)"
              : ":hover,:focus-within",
          ) &&
          !document.querySelector("dialog[open]")
        ) {
          angle +=
            (wheel ? count / config.wheelPeriod : config.orbitRate) *
            Number(el.dataset.speed) *
            dt;
        } else return;
        render();
      }
      const watcher = new IntersectionObserver(([entry]) => {
        const visible = entry.isIntersecting;
        if (visible && animate) gsap.ticker.add(tick);
        else gsap.ticker.remove(tick);
      });
      watcher.observe(el);
      const down = (e: PointerEvent) => {
        if (!e.isPrimary || e.button !== 0) return;
        drag = true;
        ctrl.dragged = false;
        settling = false;
        velocity = 0;
        last = e.clientX;
        time = e.timeStamp;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      };
      const move = (e: PointerEvent) => {
        if (!e.isPrimary) return;
        if (!drag) {
          if (desktop) {
            lean = e.clientX / innerWidth - 0.5;
            tilt = (e.clientY - rail.getBoundingClientRect().top) / h - 0.5;
            render();
          }
          return;
        }
        const dx = last - e.clientX;
        if (!ctrl.dragged && Math.abs(dx) < 5) return;
        ctrl.dragged = true;
        const shift = dx / (w * (desktop ? 0.24 : 0.55));
        angle += shift;
        velocity = gsap.utils.clamp(
          -6,
          6,
          (shift * 1000) / Math.max(8, e.timeStamp - time),
        );
        last = e.clientX;
        time = e.timeStamp;
        render();
      };
      const up = (e: PointerEvent) => {
        if (!drag || !e.isPrimary) return;
        drag = false;
        if (ctrl.dragged)
          go(
            Math.round(
              angle +
                (e.timeStamp - time < 100 ? velocity * config.inertia : 0),
            ),
          );
      };
      rail.addEventListener("pointerdown", down);
      rail.addEventListener("pointermove", move);
      rail.addEventListener("pointerup", up);
      rail.addEventListener("pointercancel", up);
      const disconnect = animate
        ? onApproach(el, () => {
            const assembly = gsap.context(() => {
              gsap.from(
                items.map((b) => b.firstElementChild),
                {
                  yPercent: desktop ? 35 : 12,
                  scale: 0.82,
                  opacity: 0.35,
                  stagger: desktop ? config.stagger : 0.025,
                  ease: "power3.out",
                  duration: desktop ? tempo.photo : tempo.layout,
                  scrollTrigger: { trigger: el, start: "top 86%", once: true },
                },
              );
              if (desktop && !wheel)
                gsap.to(rail, {
                  scale: 0.94,
                  opacity: 0.63,
                  ease: "none",
                  scrollTrigger: {
                    trigger: el,
                    start: "bottom 56%",
                    end: "bottom top",
                    scrub: true,
                  },
                });
            });
            return () => assembly.revert();
          })
        : undefined;
      return () => {
        disconnect?.();
        watcher.disconnect();
        resize.disconnect();
        gsap.ticker.remove(tick);
        rail.removeEventListener("pointerdown", down);
        rail.removeEventListener("pointermove", move);
        rail.removeEventListener("pointerup", up);
        rail.removeEventListener("pointercancel", up);
      };
    });
    try {
      const prev = sessionStorage.getItem(
        restoreKey(wheel ? "wheel" : "orbit"),
      );
      if (prev) {
        sessionStorage.removeItem(restoreKey(wheel ? "wheel" : "orbit"));
        controller.current.go(Number(prev));
      }
    } catch {}
    return () => {
      nearby.disconnect();
      mm.revert();
    };
  }, [wheel, count, wrap, distance, photos]);
  const active = itemsForMode[focus],
    photo = orbitPhotos[focus];
  const select = (d: number) => controller.current.go(focus + d);
  const remember = (index: number) => {
    try {
      sessionStorage.setItem(
        restoreKey(wheel ? "wheel" : "orbit"),
        String(index),
      );
    } catch {}
  };
  return (
    <section
      ref={root}
      className={wheel ? "wheel" : "orbit"}
      id={wheel ? "discover" : "orbit"}
      aria-label={wheel ? "The Jewellery Wheel" : "The Golden Orbit"}
      data-play={!paused}
      data-speed={speed}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLSelectElement) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          select(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      {wheel ? (
        <div className="wheelIntro">
          <span className="micro">Shop by jewellery</span>
          <h2>
            The Jewellery <em>Wheel</em>
          </h2>
        </div>
      ) : (
        <>
          <div className="orbitMode">
            {["Shop pieces", "Ring portraits"].map((label, i) => (
              <button
                key={label}
                aria-pressed={photos === !!i}
                onClick={() => mode(!!i)}
              >
                {label}
              </button>
            ))}
          </div>
          <h2>
            The Golden <em>Orbit</em>
          </h2>
        </>
      )}
      <div className="orbitRail">
        {itemsForMode.map((p, i) => {
          const className = "orbitItem" + (wheel && i === 6 ? " wheelSet" : "");
          if (photos)
            return (
              <button
                key={p.id}
                type="button"
                className={className}
                aria-label={folio[orbitPhotos[i]].alt}
                tabIndex={i === focus ? 0 : -1}
                onClick={(event) => {
                  if (!event.detail || !controller.current.dragged)
                    view(orbitPhotos[i]);
                }}
              >
                <span>
                  <Plate id={orbitPhotos[i]} small />
                </span>
              </button>
            );
          const label = wheel ? wheelTypes[i] : p.name;
          return (
            <Link
              className={className}
              key={p.id}
              aria-label={label}
              data-front={i === focus}
              prefetch={false}
              draggable={false}
              href={wheel ? categoryUrl(i) : productUrl(p)}
              tabIndex={i === focus ? 0 : -1}
              onClick={(event) => {
                if (event.detail && controller.current.dragged) {
                  event.preventDefault();
                  return;
                }
                remember(i);
              }}
            >
              <span>
                {wheel && i === 6 ? (
                  <>
                    <img src="/thumbs/19-192.webp" alt="" loading="lazy" />
                    <img src="/thumbs/1-192.webp" alt="" loading="lazy" />
                  </>
                ) : (
                  <img
                    draggable={false}
                    loading="lazy"
                    src={
                      wheel
                        ? "/thumbs/" + p.id + "-192.webp"
                        : p.id === 0
                          ? "/thumbs/0-480.webp"
                          : near
                            ? picture(p.id)
                            : undefined
                    }
                    alt=""
                  />
                )}
              </span>
              {wheel && <small className="wheelLabel">{label}</small>}
            </Link>
          );
        })}
      </div>
      <div className="orbitCaption">
        <Arrows name={wheel ? "category" : "orbit piece"} move={select} />
        <div>
          <h3 key={focus}>
            {wheel
              ? wheelTypes[focus]
              : photos
                ? folio[photo].title
                : active.name}
          </h3>
          {photos ? (
            <button className="line" onClick={() => view(photo)}>
              View portrait
            </button>
          ) : (
            <Link
              href={wheel ? categoryUrl(focus) : productUrl(active)}
              className="line orbitShop"
              onClick={() => remember(focus)}
            >
              {wheel ? "Shop " + wheelTypes[focus] : "Shop This Piece"}
            </Link>
          )}
        </div>
      </div>
      {wheel && (
        <Link href="/jewellery" className="line wheelAll">
          View all jewellery
        </Link>
      )}
      <div className="orbitTempo">
        <button
          className="round"
          aria-label={
            wheel
              ? paused
                ? "Play wheel"
                : "Pause wheel"
              : paused
                ? "Play orbit"
                : "Pause orbit"
          }
          onClick={() => pause(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
        <select
          aria-label={wheel ? "Wheel speed" : "Rotation speed"}
          value={speed}
          onChange={(e) => rate(Number(e.target.value))}
        >
          {[0.5, 1, 1.5, 2].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
      {wheel && (
        <nav className="wheelList" aria-label="All jewellery categories">
          {wheelTypes.map((label, i) => (
            <Link key={label} href={categoryUrl(i)} prefetch={false}>
              {label}
            </Link>
          ))}
        </nav>
      )}
      {preview !== null && (
        <Viewer
          id={preview}
          close={() => view(null)}
          ids={orbitPhotos}
          change={view}
        />
      )}
    </section>
  );
}
