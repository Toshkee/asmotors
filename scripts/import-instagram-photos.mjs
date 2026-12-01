import sharp from 'sharp';
import fs from 'node:fs'; import path from 'node:path';
const [,, src, out] = process.argv;
const map = {
 DgN8bjmiFQF:'audi-q5-40-tdi-quattro', DgA2yM_CBDv:'vw-tiguan-r-line-4motion', Df7rbmpCBaE:'bmw-740-xdrive-m-sport-pro',
 Dfz7rogCKtV:'mercedes-maybach-s560-4matic', DfxXCHqiJYF:'range-rover-p615-sv', DfaPlBsiIZ4:'vw-golf-8-r-line',
 DfNUYJ0CPoZ:'vw-tiguan-life', DfAY53HCNHq:'audi-q5-40-tdi-quattro-2', Dew2KvIiHk0:'bmw-740d-m-sport',
 Deuc_5pCCCj:'vw-golf-8-r-line-2', DempsHJiPVd:'porsche-cayenne-gts', DeKW7dACHk2:'land-rover-defender-110-d350-x',
 DeFKjMHCMlc:'vw-taigo-life-dsg', DeAD5tNCB3X:'vw-taigo-life'};
const files = fs.readdirSync(src).filter(f=>f.endsWith('.jpg')).sort();
let html='<body style="margin:0;background:#111;color:#fff;font:11px sans-serif;display:grid;grid-template-columns:repeat(9,1fr);gap:3px">';
for (const f of files) {
  const [post, n] = f.replace('.jpg','').split(/_(?=\d\d$)/);
  const slug = map[post.replace(/-/g,'_')]; if(!slug){console.log('skip',f);continue;}
  fs.mkdirSync(path.join(out, slug), {recursive:true});
  const dest = path.join(out, slug, `${n}.webp`);
  await sharp(path.join(src,f)).resize({width:1080, withoutEnlargement:true}).webp({quality:78}).toFile(dest);
  html += `<div><img src="/cars/${slug}/${n}.webp" style="width:100%;display:block">${slug.slice(0,18)}/${n}</div>`;
}
fs.writeFileSync(path.join(out,'..','_sheet.html'), html);
