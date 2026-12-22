"use client";
import dynamic from "next/dynamic";

import {
  useLayoutEffect,
  useRef,
  useState,
  useEffect,
  Component,
  ReactNode,
} from "react";
import { Plus, Minus, RotateCcw } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { largeMotion, motionOK, onApproach } from "@/lib/motion";
gsap.registerPlugin(ScrollTrigger);
const Studio = dynamic(() => import("./Studio"), { ssr: false });
export function Reveals() {
  useLayoutEffect(() => {
    const stops = Array.from(
      document.querySelectorAll(".photo:not(.chapters .photo)"),
      (photo) =>
        onApproach(photo, () => {
          const mm = gsap.matchMedia();
          mm.add(motionOK, () => {
            gsap.from(photo, {
              clipPath: "inset(0 0 75% 0)",
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: { trigger: photo, start: "top 94%", once: true },
            });
          });
          return () => mm.revert();
        }),
    );
    return () => stops.forEach((stop) => stop());
  }, []);
  return null;
}
export { Orbit, Archive } from "./Galleries";
export { Craft, Unwrap } from "./StoriesInMotion";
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
  function launch() {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      if (!gl) {
        fail(true);
        return;
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      fail(false);
      loaded(false);
      set(true);
    } catch {
      fail(true);
    }
  }
  useEffect(() => {
    if (!active || ready || failed) return;
    const timer = setTimeout(() => {
      fail(true);
      set(false);
    }, 18000);
    return () => clearTimeout(timer);
  }, [active, ready, failed]);
  useEffect(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add(largeMotion, () => {
      const watcher = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            launch();
            watcher.disconnect();
          }
        },
        { rootMargin: "650px" },
      );
      watcher.observe(el);
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (t) => {
          progress.current = t.progress;
        },
      });
      return () => watcher.disconnect();
    });
    return () => {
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
            src="/thumbs/0-480.webp"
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
              lost={fail}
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
              : active
                ? "Preparing the interactive ring…"
                : "Static image preview. Open the 3D study to rotate the ring."}
        </p>
        {(!active || failed) && (
          <button type="button" className="line" onClick={launch}>
            {failed ? "Retry interactive view" : "Open 3D study"}
          </button>
        )}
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
