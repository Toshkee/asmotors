// Structured data (schema.org JSON-LD) so search engines understand the shop and each car.
// Test a page at https://search.google.com/test/rich-results

import { type Car, brandsOf, isNew, statusOf, titleOf } from "./cars";
import { SITE_URL, site } from "./site";

const DEALER_ID = `${SITE_URL}/#dealer`;

/** The showroom itself: name, address, phone, Instagram */
export function dealerJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": DEALER_ID,
    name: site.name,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    image: `${SITE_URL}/og.png`,
    telephone: site.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.street,
      addressLocality: "Tirana",
      addressCountry: "AL",
    },
    sameAs: [site.instagram],
  };
}

const AVAILABILITY = {
  sale: "https://schema.org/InStock",
  coming: "https://schema.org/PreOrder",
  sold: "https://schema.org/SoldOut",
} as const;

const DRIVE = {
  AWD: "https://schema.org/AllWheelDriveConfiguration",
  RWD: "https://schema.org/RearWheelDriveConfiguration",
  FWD: "https://schema.org/FrontWheelDriveConfiguration",
} as const;

/** One car as a listing: photos, specs, price and whether it can still be bought */
export function carJsonLd(car: Car) {
  const url = `${SITE_URL}/cars/${car.slug}`;
  const name = `${titleOf(car)} ${car.year}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Car", "Product"],
        "@id": `${url}#car`,
        name,
        url,
        image: car.photos.map((p) => `${SITE_URL}${p.src}`),
        description: carDescription(car),
        brand: { "@type": "Brand", name: car.make },
        manufacturer: { "@type": "Organization", name: car.make },
        model: car.model,
        vehicleConfiguration: car.trim,
        vehicleModelDate: String(car.year),
        bodyType: car.body,
        color: car.color,
        fuelType: car.fuel,
        vehicleTransmission: car.transmission,
        driveWheelConfiguration: DRIVE[car.drivetrain],
        vehicleEngine: {
          "@type": "EngineSpecification",
          name: car.engine,
          enginePower: { "@type": "QuantitativeValue", value: car.hp, unitCode: "BHP" },
        },
        ...(car.km !== null && {
          mileageFromOdometer: { "@type": "QuantitativeValue", value: car.km, unitCode: "KMT" },
        }),
        itemCondition: isNew(car) ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
        offers: {
          "@type": "Offer",
          url,
          ...(car.price !== null && { price: car.price, priceCurrency: "EUR" }),
          availability: AVAILABILITY[statusOf(car)],
          itemCondition: isNew(car) ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
          seller: { "@id": DEALER_ID },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: SITE_URL },
          { "@type": "ListItem", position: 2, name, item: url },
        ],
      },
    ],
  };
}

const euro = (n: number) => `€${n.toLocaleString("en-US")}`;

/** The search-result text for a car page: status, key specs, price */
export function carDescription(car: Car) {
  const km = car.km === null ? null : car.km === 0 ? "New, 0 km" : `${car.km.toLocaleString("en-US")} km`;
  const specs = [String(car.year), km, `${car.hp} HP`, car.fuel, car.transmission].filter(Boolean).join(" · ");
  const status = { sale: "For sale", coming: "Coming soon", sold: "Sold" }[statusOf(car)];
  const price = car.price !== null && !car.sold ? ` ${euro(car.price)}.` : "";
  return `${status}: ${titleOf(car)}. ${specs}.${price} AS Motors, Tirana, Albania.`;
}

/** The home page's search-result text, naming the brands in stock right now */
export function homeDescription(cars: Car[]) {
  const makes = brandsOf(cars.filter((c) => !c.sold)).map((b) => b.make);
  const list = makes.length > 1 ? `${makes.slice(0, -1).join(", ")} and ${makes.at(-1)}` : makes.join("");
  return `Luxury and premium cars for sale in Tirana, Albania${list ? `: ${list}` : ""}. ${site.street}, next to Hilton Garden Inn.`;
}

/** Inline <script> contents for JSON-LD, with "<" escaped so no value can close the tag */
export const jsonLdHtml = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
