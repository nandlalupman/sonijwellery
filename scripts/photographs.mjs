import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";
const manifest = JSON.parse(await readFile("lib/photographs.json", "utf8"));
await mkdir("public/portraits", { recursive: true });
for (const { id, filename, resolution } of manifest) {
  const original = sharp("assets/editorial/originals/" + filename);
  const { width, height } = await original.metadata();
  if (width + "x" + height !== resolution) throw Error(filename);
  for (const [size, suffix] of [
    [480, "-sm"],
    [width, ""],
  ]) {
    await original
      .clone()
      .rotate()
      .resize({ width: size, withoutEnlargement: true })
      .webp({ quality: 90, effort: 5 })
      .toFile("public/portraits/" + id + suffix + ".webp");
  }
}
