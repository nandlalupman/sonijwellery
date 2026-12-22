import sharp from "sharp";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
const sources = {
  ceremony: "exec-82f8f371-a3b9-4654-9f95-3ed9c6d44e4f.png",
  portraits: "exec-4a0c7142-0d62-4f96-8b21-61ed5200cfe2.png",
  objects: "exec-d27f7f5b-4ded-4833-8113-029188c6bb4c.png",
  catalogue: "exec-5ed764b2-6492-4846-b60f-97fe1d9b9f85.png",
};
const campaigns = {
  ceremony: ["wedding", "bridal", "traditional", "festive"],
  portraits: ["everyday", "statement", "pearl", "men"],
  objects: ["antique", "gold", "silver", "rose"],
};
mkdirSync("public/campaign", { recursive: true });
for (const [k, source] of Object.entries(sources)) {
  const path = join(process.argv[2], source);
  const { width, height } = await sharp(path).metadata();
  console.log(k, width, height);
  const grid = k === "catalogue" ? [3, 4] : [2, 2];
  const [w, h] = [Math.floor(width / grid[0]), Math.floor(height / grid[1])];
  for (let i = 0; i < grid[0] * grid[1]; i++) {
    const crop = sharp(path).extract({
      left: w * (i % grid[0]) + 1,
      top: h * Math.floor(i / grid[0]) + 1,
      width: w - 2,
      height: h - 2,
    });
    if (k === "catalogue")
      await crop
        .webp({ quality: 92 })
        .toFile("public/images/" + (i + 10) + ".webp");
    else {
      const prefix = "public/campaign/" + campaigns[k][i];
      await crop
        .clone()
        .webp({ quality: 87 })
        .toFile(prefix + ".webp");
      await crop
        .clone()
        .resize(360, 470, { fit: "cover" })
        .webp({ quality: 81 })
        .toFile(prefix + "-arch.webp");
    }
  }
}
await sharp("public/images/gift.webp")
  .extract({ left: 55, top: 0, width: 280, height: 208 })
  .webp({ quality: 92 })
  .toFile("public/campaign/gifting.webp");
await sharp("public/campaign/gifting.webp")
  .resize(240, 312)
  .webp({ quality: 90 })
  .toFile("public/campaign/gifting-arch.webp");
