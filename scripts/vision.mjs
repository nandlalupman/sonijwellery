import { cp } from "node:fs/promises";

// Serve the WASM binaries from exactly the version installed by the lockfile.
await cp("node_modules/@mediapipe/tasks-vision/wasm", "public/vision/wasm", {
  recursive: true,
});
