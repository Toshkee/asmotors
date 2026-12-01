import "server-only";
import data from "./blur.json";

const map = data as Record<string, string>;

/** Tiny blurred preview for a photo path (server-side only, so it never bloats the JS bundle). */
export const blurOf = (src: string): string | undefined => map[src];
