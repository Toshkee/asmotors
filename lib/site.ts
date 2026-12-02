// Contact details (the same in every language; place names are in lib/i18n.ts)
export const site = {
  name: "AS Motors",
  phone: "+355 68 505 0505",
  phoneHref: "tel:+355685050505",
  whatsapp: "355685050505",
  street: "Bulevardi Gjergj Fishta 146",
  instagram: "https://www.instagram.com/asmotors.co/",
  instagramHandle: "@asmotors.co",
  maps:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Bulevardi Gjergj Fishta 146, Tirana, Albania"),
};

export function waLink(text?: string) {
  return `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** The public address of the site (social share images, sitemap). SITE_URL overrides it. */
export const SITE_URL =
  process.env.SITE_URL ?? (process.env.NODE_ENV === "production" ? "https://as-motors.co" : "http://localhost:3000");
