import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
const [board, folder] = process.argv.slice(2);
const src = {
  ring: "exec-2cf72902-2ffe-4162-b846-80b124f6e654.png",
  silk: "exec-d6d0d11d-a25d-47d1-8346-318b72244589.png",
  atlas: "exec-9896c28f-2e69-4f58-bf0e-826313b00c4d.png",
  editorial: "exec-26654a06-e915-420b-a739-f079c04eb412.png",
};
const path = "public/images/";
mkdirSync(path, { recursive: true });
const photo = (k) => sharp(join(folder, src[k]));
const crop = (im, left, top, width, height) =>
  im.extract({ left, top, width, height });
const save = (im, name) =>
  im.webp({ quality: 91, alphaQuality: 97 }).toFile(path + name + ".webp");
for (const k of Object.keys(src)) {
  const { width, height } = await photo(k).metadata();
  console.log(k, width, height);
}
await save(photo("silk"), "silk");
await save(photo("silk").resize(860), "silk-sm");
await save(photo("ring"), "0");
await photo("ring")
  .resize(600)
  .webp({ quality: 79, alphaQuality: 85 })
  .toFile(path + "0-sm.webp");
for (let i = 0; i < 9; i++) {
  const x = i % 3,
    y = Math.floor(i / 3),
    xs = [0, y === 1 ? 410 : 417, 840, 1254],
    ys = [0, 410, 825, 1254];
  await save(
    crop(photo("atlas"), xs[x], ys[y], xs[x + 1] - xs[x], ys[y + 1] - ys[y]),
    i + 1,
  );
}
for (const [i, key] of ["portrait", "relief", "sketch", "coin"].entries()) {
  let img = crop(
    photo("editorial"),
    (i % 2) * 627 + 2,
    Math.floor(i / 2) * 627 + 2,
    622,
    622,
  );
  await img.avif({ quality: 73 }).toFile(path + key + ".avif");
}
for (const [name, x, y, w, h] of [
  ["box", 628, 341, 270, 282],
  ["gift", 629, 628, 624, 208],
  ["bag", 241, 341, 382, 318],
  ["profile", 976, 0, 278, 336],
]) {
  await save(crop(sharp(board), x, y, w, h), name);
}
for (const [name, x, y, w, h] of [
  ["wordmark", 58, 94, 580, 104],
  ["monogram", 732, 72, 203, 202],
]) {
  const buf = await crop(sharp(board), x, y, w, h)
    .removeAlpha()
    .raw()
    .toBuffer();
  const pixels = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    buf.copy(pixels, 4 * i, 3 * i, 3 * i + 3);
    pixels[i * 4 + 3] = Math.min(255, Math.max(0, (buf[3 * i] - 16) * 2.3));
  }
  await sharp(pixels, { raw: { width: w, height: h, channels: 4 } })
    .png({ palette: true, colours: 192, dither: 0 })
    .toFile(path + name + ".png");
}
