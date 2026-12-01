// Makes the smaller copies of every car photo that lib/image-loader.ts serves.
// Runs before `dev` and `build`; skips copies that are already up to date.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = "public/cars";
const OUT = "public/img/cars";
const WIDTHS = [360, 640, 828];

let made = 0;
for (const slug of await fs.readdir(SRC)) {
  const dir = path.join(SRC, slug);
  if (!(await fs.stat(dir)).isDirectory()) continue;
  await fs.mkdir(path.join(OUT, slug), { recursive: true });
  for (const file of await fs.readdir(dir)) {
    if (!file.endsWith(".webp")) continue;
    const src = path.join(dir, file);
    const srcTime = (await fs.stat(src)).mtimeMs;
    for (const w of WIDTHS) {
      const out = path.join(OUT, slug, file.replace(/\.webp$/, `-${w}.webp`));
      const outTime = await fs.stat(out).then((s) => s.mtimeMs, () => 0);
      if (outTime >= srcTime) continue;
      await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: 72 }).toFile(out);
      made++;
    }
  }
}
console.log(made ? `sizes: made ${made} photo copies` : "sizes: all photo copies up to date");
