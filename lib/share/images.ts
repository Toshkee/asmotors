// Browser-side image helpers for sharing (photos as JPEG, logo as PNG).

/** Loads a photo and re-encodes it as JPEG: every chat app accepts JPEG as a picture. */
export async function photoAsJpeg(url: string, quality = 0.88): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`photo ${res.status}`);
  const bitmap = await createImageBitmap(await res.blob());
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
  bitmap.close();
  return canvasBlob(canvas, "image/jpeg", quality);
}

/**
 * The AS MOTORS wordmark as a PNG, taken from the logo already on the page
 * (its colours come from CSS classes, so they are set inline for the copy).
 */
export async function logoPng(width = 1200): Promise<Blob> {
  const live = document.querySelector<SVGSVGElement>('svg[aria-label="AS Motors"]');
  if (!live) throw new Error("logo not found");
  const svg = live.cloneNode(true) as SVGSVGElement;
  const [as, motors] = svg.querySelectorAll("g");
  as?.setAttribute("fill", "#e1252f");
  motors?.setAttribute("fill", "#ffffff");
  svg.removeAttribute("class");
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  const [, , vw, vh] = (svg.getAttribute("viewBox") ?? "0 0 774 105").split(" ").map(Number);
  const height = Math.round((width * vh) / vw);
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));

  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.outerHTML)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
  return canvasBlob(canvas, "image/png");
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode failed"))), type, quality),
  );
}
