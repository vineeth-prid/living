import type { Metadata } from "next";

// Single source of truth for site-wide facts (contact, nav, brand).
export const site = {
  name: "Living",
  legalName: "Living by ITR",
  parent: "ITR Group",
  tagline: "Life Happens Here.",
  description:
    "Living is a premium PropTech ecosystem by ITR Group — property sales, NRI concierge, and a complete platform for apartment communities across Ernakulam, Kochi and Kerala.",
  url: "https://livingbyitr.com",
  locale: "en_IN",
  phone: "+91 9344 36 7324",
  phoneRaw: "+919344367324",
  whatsapp: "919344367324",
  email: "talktous@livingbyitr.com",
  address: {
    line: "Living, Kakkanad Head Office",
    city: "Ernakulam",
    region: "Kerala",
    country: "IN",
  },
  hours: "Mon – Sat · 9:30 to 6:30",
  // Kakkanad, Ernakulam approx.
  geo: { lat: 10.0159, lng: 76.3419 },
  sameAs: [
    "https://www.facebook.com/itrgroups.kochi/",
    "https://www.instagram.com/itr_groups/",
  ],
} as const;

// Per-page metadata: unique title + description, canonical, and matching OG.
// `metadataBase` in the root layout turns the relative paths into absolute URLs.
export function pageMeta(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    // Mirrors the rendered <title>, which the root `%s · Living` template builds.
    openGraph: { title: `${title} · ${site.name}`, description, url: path },
  };
}

/**
 * The primary navigation.
 *
 * `children` turns an item into a menu. Services has three distinct offers
 * that were only reachable by landing on the page and scrolling — naming them
 * in the nav is the difference between "they have services" and "they do the
 * thing I came for".
 *
 * The parent stays a real link in every case: a menu that cannot be clicked
 * strands anyone on a touch screen or a keyboard.
 */
export const nav = [
  { label: "Home", href: "/" },
  {
    label: "Our services",
    href: "/services",
    children: [
      {
        label: "Property buying",
        href: "/services#buying",
        blurb: "Find a home in Kochi, with someone on your side.",
      },
      {
        label: "Sell your property",
        href: "/services#selling",
        blurb: "Valuation, photography, marketing and the closing.",
      },
      {
        label: "Property management",
        href: "/services#property-care",
        blurb: "Inspections, maintenance, utilities and upkeep, year round.",
      },
      {
        label: "NRI concierge",
        href: "/services#nri",
        blurb: "You looked after while you are abroad — papers, people, plans.",
      },
      {
        // Its own product on its own domain, so this leaves the site. The
        // `external` flag is what the nav reads to open it in a new tab with
        // rel=noopener rather than routing it through next/link.
        label: "Cabs",
        href: "https://cabs.livingbyitr.com/",
        blurb: "Airport runs and day hire, booked through Living.",
        external: true,
      },
    ],
  },
  {
    label: "Platform",
    href: "/platform",
    children: [
      {
        label: "Flats & associations",
        href: "/platform",
        blurb: "One app for residents, vendors and the committee.",
      },
      {
        label: "Building owners",
        href: "/platform/building-owners",
        blurb: "Tasks, expenses and tenants in one place. Free early access.",
      },
    ],
  },
  { label: "About Living", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export type NavItem = (typeof nav)[number];

/**
 * Where this deployment's own admin lives.
 *
 * `site.url` is the public, canonical address and has to stay production —
 * canonical tags, OG images and JSON-LD all point there on purpose, from every
 * environment. A staff link is the opposite: it has to point at the server the
 * draft was actually created on. Sending a link to livingbyitr.com for a draft
 * that only exists in staging is how a reviewer ends up looking at a listing
 * that isn't there.
 *
 * So set APP_BASE_URL per environment. Unset, this is production, which is what
 * it always was.
 */
const appBaseUrl = (): string =>
  (process.env.APP_BASE_URL ?? site.url).replace(/\/+$/, "");

/**
 * Where staff review a listing that is not on the website.
 *
 * Deliberately an admin path: a draft has no public URL and must not be given
 * one. Anything under /admin is behind the session check, so a link that
 * leaks goes to a login screen rather than to an unpublished listing.
 */
export const adminPropertyUrl = (id: string) =>
  `${appBaseUrl()}/admin/properties/${id}`;

/**
 * The absolute URL the WhatsApp gateway fetches a broadcast attachment from.
 *
 * Absolute because the fetch is made by OpenWA on the VPS, not by a browser on
 * this origin — a relative /media path resolves against the gateway and 404s.
 *
 * Anonymous on purpose, and the only uploaded media that is: app/media reads
 * the broadcast row to decide, so the key must be one Living actually stored
 * for a broadcast. The random suffix in the key is what keeps it unguessable.
 */
export const broadcastMediaUrl = (storageKey: string) =>
  `${appBaseUrl()}/media/${storageKey.replace(/^\/+/, "")}`;

export const waLink = (msg?: string) =>
  `https://wa.me/${site.whatsapp}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`;
export const telLink = `tel:${site.phoneRaw}`;
export const mailLink = `mailto:${site.email}`;
