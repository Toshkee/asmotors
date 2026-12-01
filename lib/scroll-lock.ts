/**
 * Freezes the page behind pop-ups.
 *
 * iOS Safari ignores `overflow: hidden` on <body> for touch scrolling, so a swipe
 * inside a sheet would scroll the site behind it. Pinning <body> with
 * `position: fixed` (offset by the current scroll) is the reliable fix; the scroll
 * position is restored on unlock. Counted, so a sheet and the photo viewer on top
 * of it can't unlock each other.
 */
let locks = 0;
let savedY = 0;

export function lockScroll() {
  if (locks++ === 0) {
    savedY = window.scrollY;
    const s = document.body.style;
    s.position = "fixed";
    s.top = `-${savedY}px`;
    s.left = "0";
    s.right = "0";
    s.overflow = "hidden";
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--locks === 0) {
      const s = document.body.style;
      s.position = s.top = s.left = s.right = s.overflow = "";
      window.scrollTo({ top: savedY, behavior: "instant" });
    }
  };
}
