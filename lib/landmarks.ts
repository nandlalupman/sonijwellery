import {
  FilesetResolver,
  FaceLandmarker,
  HandLandmarker,
  PoseLandmarker,
} from "@mediapipe/tasks-vision";
import type { Model } from "./fittings";

export async function detectWith(kind: Model, live: boolean) {
  const files = await FilesetResolver.forVisionTasks("/vision/wasm");
  const file = kind === "pose" ? "pose_landmarker_lite" : kind + "_landmarker";
  const options = {
    baseOptions: { modelAssetPath: "/vision/" + file + ".task" },
    runningMode: live ? ("VIDEO" as const) : ("IMAGE" as const),
  };
  const task =
    kind === "face"
      ? await FaceLandmarker.createFromOptions(files, options)
      : kind === "hand"
        ? await HandLandmarker.createFromOptions(files, options)
        : await PoseLandmarker.createFromOptions(files, options);
  const frame = document.createElement("canvas");
  const ctx = frame.getContext("2d")!;
  return {
    read(
      input: HTMLVideoElement | HTMLImageElement,
      width: number,
      height: number,
    ) {
      const reduction = Math.min(1, 720 / Math.max(width, height));
      const w = Math.round(width * reduction),
        h = Math.round(height * reduction);
      if (frame.width !== w || frame.height !== h) {
        frame.width = w;
        frame.height = h;
      }
      ctx.drawImage(input, 0, 0, w, h);
      const result = live
        ? task.detectForVideo(frame, performance.now())
        : task.detect(frame);
      const pts = (
        "faceLandmarks" in result ? result.faceLandmarks : result.landmarks
      )[0];
      if (!pts) return;
      return pts.map(({ x, y, visibility }) => ({
        x: live ? 1 - x : x,
        y,
        visibility,
      }));
    },
    close() {
      task.close();
      frame.width = frame.height = 0;
    },
  };
}
