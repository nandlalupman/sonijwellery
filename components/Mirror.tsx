"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Camera,
  ImageUp,
  RotateCcw,
  UserRound,
} from "lucide-react";
import { products, picture, productUrl, money } from "@/lib/catalogue";
import { useShop } from "@/lib/store";
import { fittings, fittingFor, trackerFor } from "@/lib/fittings";
import { placement, fingers, type Point } from "@/lib/placement";
import { Save } from "./Shop";

type Source =
  | { type: "model" }
  | { type: "photo"; url: string }
  | { type: "live"; stream: MediaStream };
const origin = { x: 0, y: 0, scale: 100, rotation: 0 };
function dispose(source: Source) {
  if (source.type === "live")
    source.stream.getTracks().forEach((track) => track.stop());
  if (source.type === "photo") URL.revokeObjectURL(source.url);
}
const tips: Record<string, string> = {
  face: "Face forward with both ears visible.",
  pose: "Include your neck and both shoulders.",
  hand: "Show the back of your hand, fingers apart and wrist visible.",
};
export default function Mirror() {
  const search = useSearchParams();
  const initial = products.find((p) => p.slug === search.get("piece"))?.id;
  const [id, select] = useState(
    initial !== undefined && fittingFor(initial) ? initial : 1,
  );
  const product = products[id],
    group = fittingFor(id)!,
    kind = trackerFor(group);
  const [source, setSource] = useState<Source>({ type: "model" });
  const [error, warn] = useState("");
  const [adjust, move] = useState(origin);
  const [finger, setFinger] = useState(3);
  const [auto, track] = useState(true);
  const [status, report] = useState("");
  const [size, setSize] = useState("");
  const [frame, ready] = useState<{
    width: number;
    height: number;
    source: Source;
  }>();
  const [landmarks, mark] = useState<{
    points: Point[];
    source: Source;
    kind: string;
  }>();
  const media = useRef<Source>({ type: "model" }),
    request = useRef(0);
  const camera = useRef<HTMLVideoElement>(null),
    photo = useRef<HTMLImageElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const upload = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const live = source.type === "live",
    model = source.type === "model";
  const variant = product.variants.length === 1 ? product.variants[0] : size;
  const full = useShop((s) =>
    s.lines.some(
      (line) =>
        !line.gift &&
        line.id === id &&
        line.variant === variant &&
        line.qty >= 99,
    ),
  );
  const reset = useCallback(() => {
    move(origin);
    setFinger(3);
  }, []);
  const replace = useCallback(
    (next: Source, message = "") => {
      request.current++;
      dispose(media.current);
      media.current = next;
      setSource(next);
      warn(message);
      reset();
      mark(undefined);
      track(true);
      report("");
    },
    [reset],
  );
  function choose(n: number) {
    select(n);
    setSize("");
    reset();
    if (trackerFor(fittingFor(n)!) !== kind) {
      mark(undefined);
      report("");
    }
  }
  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) {
      warn("Camera unavailable. Choose a photo or use the model.");
      return;
    }
    const token = ++request.current;
    warn("Waiting for camera permission…");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 960 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      if (token !== request.current || document.hidden) {
        dispose({ type: "live", stream });
        return;
      }
      replace({ type: "live", stream });
    } catch {
      if (token === request.current)
        warn(
          "Camera access unavailable. Choose a photo or continue with the model.",
        );
    }
  }
  useEffect(() => {
    const cancelPending = () => {
      request.current++;
    };
    const leave = () => {
      request.current++;
      if (media.current.type === "live") replace({ type: "model" });
      else warn("");
    };
    const hide = () => {
      if (document.hidden) leave();
    };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", hide);
    return () => {
      cancelPending();
      dispose(media.current);
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [replace]);
  useEffect(() => {
    if (source.type !== "live" || !camera.current) return;
    const el = camera.current;
    const ended = () => replace({ type: "model" }, "Camera stopped.");
    const video = source.stream.getVideoTracks()[0];
    video?.addEventListener("ended", ended);
    el.srcObject = source.stream;
    el.play().catch(() => {
      if (media.current === source) ended();
    });
    return () => {
      video?.removeEventListener("ended", ended);
      el.srcObject = null;
    };
  }, [source, replace]);
  useEffect(() => {
    if (!frame || frame.source !== source || model || !auto) return;
    let stale = false,
      timer = 0,
      release: (() => void) | undefined;
    const input = live ? camera.current : photo.current;
    if (!input) return;
    function failed() {
      if (stale) return;
      report("Tracking unavailable. Drag the jewellery to position it.");
      mark(undefined);
      release?.();
      release = undefined;
    }
    async function begin() {
      report("Finding placement on this device…");
      const { detectWith } = await import("@/lib/landmarks");
      if (stale) return;
      const detector = await detectWith(kind, live);
      if (stale) {
        detector.close();
        return;
      }
      release = detector.close;
      let previous: Point[] | undefined;
      const sample = () => {
        if (stale) return;
        try {
          const pts = detector.read(input!, frame!.width, frame!.height);
          if (
            pts &&
            (kind !== "pose" || [11, 12].every((i) => pts[i].visibility > 0.4))
          ) {
            const points = pts.map(({ x, y }, i) => ({
              x: previous ? x * 0.7 + 0.3 * previous[i].x : x,
              y: previous ? y * 0.7 + 0.3 * previous[i].y : y,
            }));
            mark({ points, source, kind });
            previous = points;
            report(live ? "Following movement" : "Placed on your photo");
          } else {
            previous = undefined;
            mark(undefined);
            report(
              "No clear landmarks. " + tips[kind] + " Or adjust manually.",
            );
          }
          if (live) timer = window.setTimeout(sample, 95);
          else {
            release?.();
            release = undefined;
          }
        } catch {
          failed();
        }
      };
      sample();
    }
    begin().catch(failed);
    return () => {
      stale = true;
      clearTimeout(timer);
      release?.();
    };
  }, [source, kind, frame, auto, live, model]);
  const art = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(-1);
  useEffect(() => {
    const img = art.current,
      layer = canvas.current;
    if (!layer || !img || !frame || frame.source !== source) return;
    const ctx = layer.getContext("2d");
    if (!ctx) return;
    const ratio = frame.width / frame.height;
    const resolution = source.type === "live" ? 900 : 1400;
    const w = Math.max(1, Math.round(resolution * Math.min(1, ratio))),
      h = Math.max(1, Math.round(resolution * Math.min(1, 1 / ratio)));
    if (layer.width !== w || layer.height !== h) {
      layer.width = w;
      layer.height = h;
    } else ctx.clearRect(0, 0, w, h);
    if (loaded !== id || !img.naturalWidth) return;
    const points =
      auto && landmarks?.kind === kind && landmarks.source === source
        ? landmarks.points
        : undefined;
    const pins = placement(group, finger, ratio, points);
    const pair = pins.length === 2;
    pins.forEach((pin, i) => {
      const x = (pin.x + adjust.x / 100) * w,
        y = (pin.y + adjust.y / 100) * h;
      const scale =
        ((w * pin.width * adjust.scale) / 100) *
        (({ 14: 0.56, 11: 0.69, 5: 0.69, 9: 1.18 } as Record<number, number>)[
          id
        ] ?? 1);
      const width = scale / pins.length,
        height = (scale * img.naturalHeight) / img.naturalWidth;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(((pin.angle + adjust.rotation) * Math.PI) / 180);
      // The clasp at the back of the choker sits behind the neck.
      if (id === 18) {
        ctx.beginPath();
        ctx.moveTo(-width / 2, -height / 2);
        ctx.lineTo(-width * 0.355, -height / 2);
        ctx.quadraticCurveTo(0, height * 0.08, width * 0.355, -height / 2);
        ctx.lineTo(width / 2, -height / 2);
        ctx.lineTo(width / 2, height / 2);
        ctx.lineTo(-width / 2, height / 2);
        ctx.clip();
      }
      ctx.shadowColor = "#32180045";
      ctx.shadowBlur = width * 0.035;
      ctx.shadowOffsetY = width * 0.025;
      const sw = img.naturalWidth / pins.length;
      ctx.drawImage(
        img,
        i * sw,
        0,
        sw,
        img.naturalHeight,
        -width / 2,
        -height * (pair ? (id === 14 ? 0.49 : 0.105) : 0.5),
        width,
        height,
      );
      ctx.restore();
    });
  }, [frame, landmarks, kind, group, source, finger, auto, adjust, id, loaded]);
  function adjustBy(axis: "x" | "y" | "rotation" | "scale", value: number) {
    move((a) => ({ ...a, [axis]: value }));
  }
  const base = kind === "hand" ? "hand" : "portrait";
  return (
    <section className="page mirror">
      <div className="mirrorHeading">
        <span className="micro">BELZARELLE Virtual Mirror</span>
        <h1>
          See the Beauty. <em>Make It Yours.</em>
        </h1>
      </div>
      <div className="mirrorLayout">
        <div className="mirrorView">
          <div className="sources">
            <button
              aria-pressed={model}
              onClick={() => {
                if (!model) replace({ type: "model" });
                else {
                  request.current++;
                  warn("");
                  reset();
                }
              }}
            >
              <UserRound />
              Model
            </button>
            <button
              aria-pressed={source.type === "photo"}
              onClick={() => upload.current?.click()}
            >
              <ImageUp />
              Upload a photo
            </button>
            <input
              ref={upload}
              type="file"
              hidden
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                if (
                  !/^image\/(jpeg|png|webp|avif)$/.test(file.type) ||
                  file.size > 20 * 1024 * 1024
                ) {
                  warn("Choose a JPEG, PNG, WebP or AVIF photo under 20 MB.");
                  return;
                }
                replace({ type: "photo", url: URL.createObjectURL(file) });
              }}
            />
            <button
              aria-pressed={live}
              onClick={() => (live ? replace({ type: "model" }) : start())}
            >
              <Camera />
              {live ? "Stop camera" : "Live camera"}
            </button>
          </div>
          <div className="mirrorStage">
            {live ? (
              <video
                muted
                playsInline
                autoPlay
                ref={camera}
                onResize={(e) => {
                  const v = e.currentTarget;
                  if (v.videoWidth)
                    ready({
                      width: v.videoWidth,
                      height: v.videoHeight,
                      source,
                    });
                }}
                onLoadedData={(e) =>
                  ready({
                    source,
                    width: e.currentTarget.videoWidth,
                    height: e.currentTarget.videoHeight,
                  })
                }
              />
            ) : (
              <img
                ref={photo}
                src={
                  source.type === "photo"
                    ? source.url
                    : "/vision/" + base + ".webp"
                }
                alt={model ? "Model preview" : "Your selected photo"}
                onLoad={(e) =>
                  ready({
                    source,
                    width: e.currentTarget.naturalWidth,
                    height: e.currentTarget.naturalHeight,
                  })
                }
                onError={() => {
                  if (!model)
                    replace(
                      { type: "model" },
                      "Unable to read this photo. Try a different image.",
                    );
                }}
              />
            )}
            <img
              hidden
              key={id}
              ref={art}
              src={picture(id)}
              alt=""
              onLoad={() => setLoaded(id)}
            />
            <canvas
              ref={canvas}
              aria-label={
                product.name +
                " overlay. Drag to position or use the adjustments."
              }
              onPointerDown={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                if (!frame) return;
                const factor = Math.min(
                  rect.width / frame.width,
                  rect.height / frame.height,
                );
                const w = frame.width * factor,
                  h = frame.height * factor;
                drag.current = {
                  x: e.clientX - (adjust.x * w) / 100,
                  y: e.clientY - (adjust.y * h) / 100,
                  id: e.pointerId,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onLostPointerCapture={() => (drag.current = null)}
              onPointerMove={(e) => {
                if (!frame || drag.current?.id !== e.pointerId) return;
                const rect = e.currentTarget.getBoundingClientRect(),
                  factor = Math.min(
                    rect.width / frame.width,
                    rect.height / frame.height,
                  );
                const clamp = (n: number) =>
                  Math.max(-100, Math.min(100, Math.round(n)));
                const x = clamp(
                    (100 * (e.clientX - drag.current.x)) /
                      (frame.width * factor),
                  ),
                  y = clamp(
                    (100 * (e.clientY - drag.current.y)) /
                      (frame.height * factor),
                  );
                move((a) => ({ ...a, x, y }));
              }}
            />
            <span aria-live="polite">
              {error ||
                (model
                  ? "Drag to position"
                  : auto
                    ? status
                    : "Manual placement")}
            </span>
          </div>
          <p>
            Approximate styling preview only. Size and fit may vary. Photos and
            video stay on this device and are never saved by the mirror.
          </p>
        </div>
        <div className="mirrorOptions">
          <div className="mirrorRow">
            <label htmlFor="category">Jewellery</label>
            <select
              id="category"
              value={group}
              onChange={(e) => choose(fittings[e.target.value][0])}
            >
              {Object.keys(fittings).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </div>
          <div className="fittings" key={group}>
            {fittings[group].map((n) => (
              <button
                key={n}
                aria-label={"Try " + products[n].name}
                aria-pressed={id === n}
                onClick={() => choose(n)}
              >
                <img src={picture(n)} alt="" />
              </button>
            ))}
          </div>
          <div className="mirrorRow">
            <h2>{product.name}</h2>
            <Save p={product} />
          </div>
          <div className="mirrorRow">
            <span>{money(product.price)} · Sample price</span>
            <Link href={productUrl(product)} className="line">
              View details
            </Link>
          </div>
          <div className="positioning">
            <div className="mirrorRow">
              <span className="micro">Adjust placement</span>
              <button onClick={reset}>
                <RotateCcw size={15} /> Reset
              </button>
            </div>
            {!model && (
              <div>
                <label>
                  <input
                    type="checkbox"
                    checked={auto}
                    onChange={(e) => track(e.target.checked)}
                  />{" "}
                  Automatic placement
                </label>
                <p>{tips[kind]}</p>
              </div>
            )}
            {group === "Rings" && (
              <label className="mirrorRow">
                Finger
                <select
                  value={finger}
                  onChange={(e) => setFinger(Number(e.target.value))}
                >
                  {fingers.map((f, i) => (
                    <option key={f} value={i}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="sliders">
              {(["scale", "rotation", "x", "y"] as const).map((key, i) => (
                <label key={key}>
                  {["Scale", "Rotation", "Horizontal", "Vertical"][i]}
                  <input
                    type="range"
                    min={[15, -180, -100, -100][i]}
                    max={[300, 180, 100, 100][i]}
                    value={adjust[key]}
                    onChange={(e) => adjustBy(key, Number(e.target.value))}
                  />
                </label>
              ))}
            </div>
          </div>
          <form
            className="mirrorRow"
            onSubmit={(e) => {
              e.preventDefault();
              if (variant && !full)
                useShop.getState().change(id, variant, 1, true);
            }}
          >
            {product.variants.length > 1 && (
              <select
                aria-label="Size or length"
                required
                value={size}
                onChange={(e) => setSize(e.target.value)}
              >
                <option value="">
                  Select{" "}
                  {kind === "pose"
                    ? "length"
                    : group === "Rings"
                      ? "size (EU)"
                      : "size"}
                </option>
                {product.variants.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            )}
            <button disabled={full} className="btn grow">
              {full ? "Bag limit reached" : "Add to bag"} <ArrowRight />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
