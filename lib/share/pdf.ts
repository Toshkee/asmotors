// One-page A4 spec sheet for a car, made in the browser (loaded only when needed).
import {
  PDFDocument, PDFName, PDFString, StandardFonts, clip, endPath, popGraphicsState, pushGraphicsState, rectangle, rgb,
  type PDFFont, type PDFImage, type PDFPage,
} from "pdf-lib";
import { type Car, titleOf } from "../cars.ts";
import { type SiteTexts, choiceText, colorText, conditionText, kmText, priceText } from "../i18n.ts";
import { site } from "../site.ts";

const W = 595.28; // A4 in points
const H = 841.89;
const M = 36;

const ink = rgb(0.035, 0.035, 0.04);
const red = rgb(0.882, 0.145, 0.184);
const text = rgb(0.09, 0.09, 0.1);
const mute = rgb(0.43, 0.43, 0.46);
const panel = rgb(0.955, 0.955, 0.96);
const line = rgb(0.87, 0.87, 0.89);

/** Standard PDF fonts only know Latin characters: drop anything else rather than fail. */
const clean = (s: string) => s.replace(/[^\x20-\x7E -ÿ€–—·’“”]/g, "");

export async function carPdf({
  car,
  url,
  logo,
  photos,
  t,
}: {
  car: Car;
  /** Texts in the language the site is shown in */
  t: SiteTexts;
  /** Full link to the car on the site */
  url: string;
  logo: Blob;
  /** JPEGs, cover first (up to 4 are used) */
  photos: Blob[];
}): Promise<Blob> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(clean(`${titleOf(car)} ${car.year} – AS Motors`));
  pdf.setAuthor("AS Motors");
  const page = pdf.addPage([W, H]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  // y is measured from the top of the page, like a web page
  const at = (top: number) => H - top;
  const write = (s: string, x: number, top: number, size: number, font: PDFFont, color = text) =>
    page.drawText(clean(s), { x, y: at(top), size, font, color });
  const fit = (s: string, font: PDFFont, size: number, max: number) => {
    let out = clean(s);
    while (out.length > 1 && font.widthOfTextAtSize(out, size) > max) out = out.slice(0, -2) + "…";
    return out;
  };

  // Header band with the logo and phone
  page.drawRectangle({ x: 0, y: at(78), width: W, height: 78, color: ink });
  const logoImg = await pdf.embedPng(await logo.arrayBuffer());
  const logoH = 20;
  page.drawImage(logoImg, { x: M, y: at(29 + logoH), width: (logoImg.width / logoImg.height) * logoH, height: logoH });
  const phoneW = bold.widthOfTextAtSize(site.phone, 11);
  write(site.phone, W - M - phoneW, 37, 11, bold, rgb(1, 1, 1));
  const tag = t.pdfTag;
  write(tag, W - M - regular.widthOfTextAtSize(tag, 8.5), 52, 8.5, regular, rgb(0.62, 0.62, 0.66));

  // Title
  write(car.make.toUpperCase(), M, 110, 10, bold, red);
  write(fit(car.model, bold, 26, W - 2 * M), M, 139, 26, bold);
  write(fit(car.trim, regular, 12, W - 2 * M), M, 158, 12, regular, mute);

  // Photos: cover on the left, up to three more underneath
  const jpgs = await Promise.all(photos.slice(0, 4).map(async (b) => pdf.embedJpg(await b.arrayBuffer())));
  const bodyTop = 180;
  const coverW = 250;
  const coverH = 312.5;
  if (jpgs[0]) drawPhoto(page, jpgs[0], M, at(bodyTop + coverH), coverW, coverH);

  // Right column: price, then specs
  const cx = M + coverW + 18;
  const cw = W - M - cx;
  page.drawRectangle({ x: cx, y: at(bodyTop + 72), width: cw, height: 72, color: panel });
  write(t.pdfPrice, cx + 14, bodyTop + 20, 8, bold, mute);
  write(priceText(t, car), cx + 14, bodyTop + 44, 17, bold, car.sold ? red : text);
  write(
    car.sold ? t.pdfSoldNote : car.coming ? t.pdfComingNote : t.priceNote,
    cx + 14, bodyTop + 60, 8.5, regular, mute,
  );

  const specs: [string, string][] = [
    [t.year, String(car.year)],
    [t.mileage, kmText(t, car.km)],
    [t.power, `${car.hp} ${t.hp}`],
    [t.engine, car.engine],
    [t.fuel, choiceText(t, car.fuel)],
    [t.gearbox, choiceText(t, car.transmission)],
    [t.drive, choiceText(t, car.drivetrain)],
    [t.body, choiceText(t, car.body)],
    [t.colour, colorText(t, car.color)],
    [t.condition, conditionText(t, car)],
  ];
  const rowH = (coverH - 72 - 14) / specs.length;
  specs.forEach(([k, v], i) => {
    const top = bodyTop + 72 + 14 + i * rowH;
    write(k, cx, top + 14, 9, regular, mute);
    write(fit(v, bold, 10, cw - 92), cx + 92, top + 14, 10, bold);
    page.drawLine({ start: { x: cx, y: at(top + rowH) }, end: { x: cx + cw, y: at(top + rowH) }, thickness: 0.5, color: line });
  });

  const thumbs = jpgs.slice(1);
  if (thumbs.length) {
    const gap = 12;
    const tw = (W - 2 * M - 2 * gap) / 3;
    const th = tw * 1.25;
    const top = bodyTop + coverH + 14;
    thumbs.forEach((img, i) => drawPhoto(page, img, M + i * (tw + gap), at(top + th), tw, th));
  }

  // Footer: address, contact and a clickable link to the car
  const ft = 742;
  page.drawLine({ start: { x: M, y: at(ft) }, end: { x: W - M, y: at(ft) }, thickness: 0.5, color: line });
  write(`AS MOTORS · ${site.street}, ${t.landmarkInline}, ${t.city}`, M, ft + 18, 8.5, regular, mute);
  write(`${t.pdfContact} ${site.phone} · Instagram ${site.instagramHandle}`, M, ft + 32, 8.5, regular, mute);
  const linkText = fit(`${t.pdfViewOnline} ${url}`, bold, 9.5, W - 2 * M);
  write(linkText, M, ft + 50, 9.5, bold, red);
  const lw = bold.widthOfTextAtSize(linkText, 9.5);
  const annot = pdf.context.register(
    pdf.context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: [M, at(ft + 53), M + lw, at(ft + 40)],
      Border: [0, 0, 0],
      A: { Type: "Action", S: "URI", URI: PDFString.of(url) },
    }),
  );
  page.node.set(PDFName.of("Annots"), pdf.context.obj([annot]));

  const bytes = await pdf.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
}

/** Fills the box with the photo, cropping the overflow (like object-fit: cover on the site) */
function drawPhoto(page: PDFPage, img: PDFImage, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  page.pushOperators(pushGraphicsState(), rectangle(x, y, w, h), clip(), endPath());
  page.drawImage(img, { x: x + (w - dw) / 2, y: y + (h - dh) / 2, width: dw, height: dh });
  page.pushOperators(popGraphicsState());
}
