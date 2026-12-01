// Second import: more Instagram posts. Appends photos to existing cars and creates new ones.
// Usage: node scripts/import-instagram-photos-2.mjs <extracted-jpg-dir> public/cars
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const [, , src, out] = process.argv;
const MAX = 16;
const all = fs.readdirSync(src).filter((f) => f.endsWith(".jpg")).sort();
const imgs = (post, order) => {
  const list = all.filter((f) => f.startsWith(post + "_"));
  return order ? order.map((i) => list[i]).filter(Boolean) : list;
};
const T = (p) => [[p, [1]]]; // title-card post: clean full-car shot first
const TEND = (p) => [[p, [0]]]; // ...and the title card (with text) last

const plan = {
  // existing cars: add the clean showroom shot + title card
  "audi-q5-40-tdi-quattro": [...T("DgN8d8ciLxd"), ...TEND("DgN8d8ciLxd")],
  "vw-tiguan-r-line-4motion": [...T("DgA20n6iMvQ"), ...TEND("DgA20n6iMvQ")],
  "bmw-740-xdrive-m-sport-pro": [...T("Df7rdHVCJtR"), ...TEND("Df7rdHVCJtR")],
  "mercedes-maybach-s560-4matic": [...T("Dfz7tpfiL0i"), ...TEND("Dfz7tpfiL0i")],
  "range-rover-p615-sv": [["DcLyAeiiPZp"], ...T("DfxXIh-iDUl"), ...TEND("DfxXIh-iDUl")],
  "vw-golf-8-r-line": [...T("DfaPnQCCLXk"), ...TEND("DfaPnQCCLXk")],
  "vw-tiguan-life": [...T("DfNUaStCBsM"), ...TEND("DfNUaStCBsM")],
  "audi-q5-40-tdi-quattro-2": [...T("DfAY76DCHY0"), ...TEND("DfAY76DCHY0")],
  "bmw-740d-m-sport": [...T("Dew2MMeiJ_T"), ...TEND("Dew2MMeiJ_T")],
  "vw-golf-8-r-line-2": [...T("DeudA-miN85"), ...TEND("DeudA-miN85")],
  "porsche-cayenne-gts": [["DcOK4f2COQA"], ...T("DempttEiBvs"), ...TEND("DempttEiBvs")],
  "land-rover-defender-110-d350-x": [...T("DeKXFzmCBgN"), ...TEND("DeKXFzmCBgN")],
  "vw-taigo-life-dsg": [...T("DeFKlEBiP_L"), ...TEND("DeFKlEBiP_L")],
  "vw-taigo-life": [...T("DeAD82NiBUK"), ...TEND("DeAD82NiBUK")],
  // new cars
  "audi-s8-exclusive-2026": [...T("DdmdQwTCGaI"), ["DdmdVJcCHb2"], ...TEND("DdmdQwTCGaI")],
  "mercedes-v300d-exclusive-long": [...T("DdZfzY0iFIv"), ["DdZfxj2CKBs"], ...TEND("DdZfzY0iFIv")],
  "audi-s8-exclusive-2025": [["DdUcXMNiDAn"]],
  "vw-touareg-r-line-final-edition": [["DdO9qdjiC2Y", [1]], ["DdO-B5jCBSk"], ["DdO-CUKonRA"], ["DdO9qdjiC2Y", [0]]],
  "audi-rs5-avant": [...T("DdHjIIdiOwb"), ["DdHjF-MiMG0"], ...TEND("DdHjIIdiOwb")],
  "audi-e-tron-gt": [...T("Dc_jzKjiH5C"), ["Dc_j80LCDya"], ["Dc_kF2viLdv"], ...TEND("Dc_jzKjiH5C")],
  "vw-tiguan-r-line-4motion-black": [["DcQOODViIl4"]],
  "rolls-royce-cullinan": [["DcEby7ACL9k"]],
  "ferrari-purosangue": [["DcBc_T4CMvg"]],
  "ferrari-sf90-xx-stradale": [["Dbtp-tNiPdK"]],
  "mercedes-g63-amg": [["DZLNmnxCP3o"]],
  "mercedes-g63-amg-2": [["DY-HrZACOjA"]],
  "ferrari-purosangue-atelier": [["DYjzaQliFrQ"]],
  "ferrari-purosangue-2025": [["DYhQqHWiM2Z"]],
  "mercedes-g400d-amg-line": [["DWGwTMciFhU"]],
  "audi-sq7-competition-plus": [["DWCHJKTiIbv"]],
  "bmw-750e-xdrive-m-sport": [["DVYvX8eiJvO"]],
  "range-rover-vogue": [["DTD0VfFiHig"]],
  "bmw-m3-competition": [["DTBMO51iDWc"]],
  "mercedes-sl63-amg": [["DTBJQfQCHaj"]],
};

const report = {};
for (const [slug, steps] of Object.entries(plan)) {
  const dir = path.join(out, slug);
  fs.mkdirSync(dir, { recursive: true });
  let n = fs.readdirSync(dir).filter((f) => f.endsWith(".webp")).length;
  const firstNew = n;
  for (const [post, order] of steps) {
    for (const f of imgs(post, order)) {
      if (n >= MAX) break;
      await sharp(path.join(src, f))
        .resize({ width: 1080, withoutEnlargement: true })
        .webp({ quality: 76 })
        .toFile(path.join(dir, `${String(n).padStart(2, "0")}.webp`));
      n++;
    }
  }
  report[slug] = { photos: n, firstNew };
}
console.log(JSON.stringify(report));
