"use client";

/**
 * Serves ready-made photo sizes instead of resizing on request.
 *
 * Every car photo is stored as the original (1080px wide) plus 360/640/828px
 * copies (made when the photo is added). The browser asks for the width it needs
 * and gets the smallest copy that is at least that wide. No image service, so it
 * costs nothing per resize.
 */
const WIDTHS = [360, 640, 828];

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!/^\/p\/(cars|photos)\/.+\.(webp|jpg)$/.test(src)) return src;
  const w = WIDTHS.find((x) => x >= width);
  return w ? src.replace(/\.(webp|jpg)$/, `-${w}.$1`) : src;
}
