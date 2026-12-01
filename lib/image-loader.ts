"use client";

/**
 * Serves ready-made photo sizes instead of resizing on request.
 *
 * Every car photo exists as the original (1080px wide) plus 360/640/828px
 * copies made by scripts/sizes.mjs. The browser asks for the width it needs and
 * gets the smallest copy that is at least that wide. No image service, so it
 * works the same on Cloudflare and Vercel and costs nothing per resize.
 */
const WIDTHS = [360, 640, 828];

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const m = /^\/cars\/(.+)\.webp$/.exec(src);
  if (!m) return src;
  const w = WIDTHS.find((x) => x >= width);
  return w ? `/img/cars/${m[1]}-${w}.webp` : src;
}
