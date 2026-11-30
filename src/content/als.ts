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
  /** Main contact, phone and WhatsApp (confirmed by James, 29 Nov 2026). */
  phone: "+233 54 649 3694",
  /** Norway number (supplied 29 Nov 2026). Whose line it is still to confirm. */
  phoneNorway: "+47 90 204 338",
  email: "aquaticlinksolutions@gmail.com",
  /** From the ALS Google Maps listing. */
  street: "VRA junction, Power House Street, Akuse",
  map: {
    lat: 6.1017508,
    lng: 0.1276723,
    /** Share link ALS sent for its Google Maps listing */
    listing: "https://share.google/VEc4gbd8bNn3MFojt",
    directions: "https://www.google.com/maps/dir/?api=1&destination=6.1017508,0.1276723",
  },
  /** Over 17 years in business (confirmed by ALS, 29 Nov 2026). */
  yearsInBusiness: 17,
  /** "About 70% of its clients are women." */
  womenClientsPercent: 70,
  trainingTarget: { people: 1000, years: 4 },
  // Mission, vision and values in ALS's own words (supplied 30 Nov 2026)
  mission:
    "Producing quality tilapia fingerlings and market-ready fish through responsible aquaculture, while creating opportunities for inclusive economic development.",
  vision: "To become a leading and trusted aquaculture enterprise in Ghana and beyond.",
  values: ["Quality", "Sustainability", "Innovation", "Inclusion", "Integrity", "Community"],
} as const;

// Leadership, supplied by James Opoku Agyemang on 29 Nov 2026. Lightly edited
// for length and plain language; photos still to come.
export const LEADERSHIP = [
  {
    name: "James Opoku Agyemang",
    role: "Founder and Chief Executive Officer",
    bio: [
      "James founded Aquatic Link Solutions and leads its development, with a focus on high-quality tilapia fingerling production and grow-out farming.",
      "He holds a Bachelor's degree in Political Science and Geography from the University of Ghana, Legon, and a Master's degree in Human Rights Law from the University of Oslo, Norway. He has more than 13 years of experience in public administration, as a Higher Executive Officer at the Norwegian Labour and Welfare Administration (NAV).",
      "Alongside that background he has built practical knowledge of tilapia farming. A central part of his vision is to empower women and persons with disabilities through education, practical training and opportunities across the aquaculture value chain, and to contribute to food security, jobs and sustainable aquaculture in Ghana and beyond.",
    ],
  },
  {
    name: "Abigail Obeng Agyemang",
    role: "General Manager",
    bio: [
      "Abigail oversees production, administration and the day-to-day running of the farm.",
      "She has more than 17 years of experience in the aquaculture industry, specialising in fish feed management and sales, tilapia fingerling hatchery operations and grow-out production.",
      "She holds a degree in Hospitality Management and a degree in Procurement and Supply Chain Management, both from Koforidua Technical University (KTU), Ghana. She coordinates farm operations, supervises production and keeps the business running well.",
    ],
  },
] as const;

// ALS Academy, the training programme (text supplied 29 Nov 2026). Enrolment
// opens later, so the programme is presented as coming soon.
export const ACADEMY = {
  name: "ALS Academy",
  title: "Inclusive aquaculture education",
  status: "Coming soon",
  /** Confirmed by ALS on 29 Nov 2026: training is free for participants. */
  free: "Training is free of charge.",
  intro:
    "A major mission of ALS Academy is to empower women and persons with disabilities through education, skills development and practical training across the whole aquaculture value chain.",
  topics: [
    "Fish production",
    "Processing and value addition",
    "Entrepreneurship",
    "Business management",
    "Marketing, including digital and online marketing",
  ],
  marketing:
    "Marketing and business development get particular attention. Participants learn how to promote their products, reach wider markets and build businesses that last.",
  aim:
    "Through inclusive, accessible training we aim to break down barriers to taking part, promote self-reliance, and create jobs and business opportunities for women and persons with disabilities in aquaculture.",
  vision:
    "To make aquaculture education accessible, inclusive and empowering, so that everyone has the opportunity to take part in and benefit from the aquaculture value chain.",
  announce: "Training programmes and enrolment dates will be announced soon.",
} as const;

export const telHref =(phone: string) => `tel:${phone.replace(/\s+/g, "")}`;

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
