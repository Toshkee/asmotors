// Generates tiny blurred previews (~200 bytes each) shown while photos load.
import sharp from "sharp";
import fs from "node:fs";
const root = "public/cars";
const out = {};
for (const car of fs.readdirSync(root).sort()) {
  for (const f of fs.readdirSync(`${root}/${car}`).sort()) {
    const buf = await sharp(`${root}/${car}/${f}`).resize(8, 10).webp({ quality: 40 }).toBuffer();
    out[`/cars/${car}/${f}`] = `data:image/webp;base64,${buf.toString("base64")}`;
  }
}
fs.writeFileSync("lib/blur.json", JSON.stringify(out));
console.log(Object.keys(out).length, "placeholders,", (JSON.stringify(out).length / 1024).toFixed(1), "KB");
