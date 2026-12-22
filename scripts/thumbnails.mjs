import sharp from "sharp";
import { mkdir } from "node:fs/promises";
await mkdir("public/thumbs", { recursive: true });
for (const [width, ids] of [
  [192, [0, 19, 5, 12, 20, 8, 1, 16, 17]],
  [480, [0]],
]) {
  for (const id of ids)
    await sharp("public/images/" + id + ".webp")
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: width === 192 ? 78 : 86 })
      .toFile("public/thumbs/" + id + "-" + width + ".webp");
}
