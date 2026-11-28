// Facts ALS has supplied (CLAUDE.md section 1). Everything on the public pages
// that is not in this file is either general description or marked
// [TO CONFIRM: ...] where it appears. When the admin "Pages content" editor
// arrives (Supabase page_content), these values move there.

export const ALS = {
  name: "Aquatic Link Solutions",
  short: "ALS",
  town: "Akuse",
  region: "Eastern Region",
  country: "Ghana",
  location: "Akuse, Eastern Region, Ghana",
  postal: "P.O. Box 434, Akosombo, Eastern Region",
  /** Phone and WhatsApp. Which number receives WhatsApp orders is still to confirm. */
  phone: "+233 54 649 3694",
  email: "aquaticlinksolutions@gmail.com",
  yearsInBusiness: 17,
  /** "About 70% of its clients are women." */
  womenClientsPercent: 70,
  trainingTarget: { people: 1000, years: 4 },
  mission:
    "To supply quality stocking materials, promote sustainable fish farming, and contribute to the growth of Ghana's aquaculture industry.",
} as const;

export const telHref = (phone: string) => `tel:${phone.replace(/\s+/g, "")}`;

export function waHref(phone: string, text?: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

// Prototype photos are generated stand-ins. Each one is labelled on the page
// until ALS sends real photos (content request item 3, due 2 Dec 2026).
export const PHOTOS = {
  women: { src: "/images/hero-women.png", width: 1344, height: 768 },
  ponds: { src: "/images/farm-ponds.png", width: 1344, height: 768 },
  harvest: { src: "/images/harvest.png", width: 1344, height: 768 },
  fingerlings: { src: "/images/fingerlings.png", width: 1344, height: 768 },
  training: { src: "/images/training.png", width: 1344, height: 768 },
} as const;
