// Blog posts supplied by ALS, loaded into the database by scripts/seed.ts and
// scripts/upsert-posts.ts. Once the admin editor is in use, edit posts there.

export type PostSeed = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  author: string;
  coverUrl: string;
  coverAlt: string;
  seoTitle?: string;
  seoDescription?: string;
  publishAt: string; // ISO
  body: string; // Markdown
};

export const POSTS: PostSeed[] = [
  {
    // Supplied by ALS as a PDF on 30 Nov 2026; text kept as written, formatted for the web.
    slug: "tilapia-cage-farming-in-ghana",
    title: "Tilapia Cage Farming in Ghana",
    excerpt:
      "A practical overview of cage-based tilapia production on Lake Volta and the Volta River: how cages work, stocking and feeding, advantages, challenges and the market.",
    category: "Cage farming",
    tags: ["tilapia", "cage farming", "Volta River", "Ghana aquaculture", "fingerlings"],
    author: "Aquatic Link Solutions",
    coverUrl: "/blog/cage-farming-volta.jpg",
    coverAlt: "Floating tilapia cages on a calm stretch of the Volta, seen from the tree-lined shore, with a canoe passing",
    seoTitle: "Tilapia Cage Farming in Ghana: A Practical Overview",
    seoDescription:
      "How tilapia cage farming works on Lake Volta and the Volta River: cage sizes, stocking, feeding, advantages, challenges and market opportunities.",
    publishAt: "2026-11-30T00:00:00.000Z",
    body: `## Introduction

Tilapia farming is one of the major components of Ghana's aquaculture industry. It is practised mainly in rivers, lakes and other suitable water bodies. In Ghana, tilapia cage farming is particularly prominent on Lake Volta and along the Volta River.

Different tilapia breeds and strains are farmed in these water bodies. However, fast-growing tilapia strains are among the most commonly used in commercial production.

## How does tilapia cage farming work?

Tilapia cage farming involves raising fish in specially designed net enclosures placed in natural water bodies. Farmers use mesh nets, floating barrels and specialised anchoring systems to keep the cages securely in position.

Common cage dimensions include 5 m × 5 m and 6 m × 6 m, although sizes may vary depending on the farmer's production capacity and farming objectives.

Stocking density depends on several factors, including cage size, net depth, water quality and the farmer's production capacity.

![Fish swimming in a green net enclosure held up by blue floating barrels on the water](/blog/cage-farming-nets.jpg "Floating cage structures showing the net enclosures and supporting infrastructure used in tilapia production.")

## Stocking and feeding management

Tilapia [fingerlings](/fingerlings) weighing approximately 0.1 g to 0.7 g are stocked in the cages. Depending on the cage dimensions and management capacity, a single cage may accommodate approximately 20,000 fingerlings or more.

Initially, the fingerlings are fed highly nutritious powdered feed to support their early growth until they reach approximately 0.5 g. At this stage, they are gradually introduced to high-quality floating pellets.

Different pellet sizes are used throughout the grow-out period to meet the nutritional requirements of the fish as they increase in size.

With proper feeding and effective farm management practices, tilapia can reach a market size of approximately 500 g within 6 to 7 months.

## Advantages of tilapia cage farming

- **Easy monitoring:** Farmers can closely monitor the fish within the cages, making it easier to observe their growth and general condition.
- **Early disease detection:** Regular monitoring can help farmers identify signs of disease and other health problems at an early stage.
- **Natural water circulation:** Flowing water through the cages helps provide a continuous supply of oxygen to the fish.
- **Lower infrastructure costs:** Compared with constructing an earthen pond system, cage farming can be less expensive to establish, depending on the location and cage infrastructure required.

## Challenges of tilapia cage farming

- **Disease outbreaks:** Disease outbreaks can cause significant losses if they are not detected and managed promptly.
- **Limited control over the water environment:** Unlike earthen ponds, where farmers have greater control over water management, cage farmers depend on the quality and conditions of the surrounding natural water body.
- **Predators and external damage:** Large aquatic animals and other predators may damage cages or nets, potentially resulting in fish escapes and significant financial losses.

## Market opportunities for tilapia in Ghana

Tilapia is one of the most popular fish consumed in Ghana, creating significant market opportunities for commercial fish farmers.

The demand for tilapia supports a broad supply chain involving fingerlings production, fish farming, feed supply, harvesting, processing, transportation, distribution and retail marketing.

This creates opportunities not only for fish farmers but also for entrepreneurs and businesses operating across the aquaculture value chain.

## Tilapia cage farming at Aquatic Link Solutions

At Aquatic Link Solutions (ALS), we are involved in grow-out tilapia farming using floating cage systems on the Volta River in Ghana. [See how our farm works](/operations).

Our operations focus on raising quality tilapia to market size through appropriate stocking, feeding and farm management practices.

Through our practical experience, we continue to contribute to the development of commercial aquaculture in Ghana and the growing domestic demand for locally produced tilapia.

## Conclusion

Tilapia cage farming presents significant opportunities for commercial aquaculture development in Ghana. With appropriate cage infrastructure, quality fingerlings, proper feeding practices and effective farm management, farmers can establish productive and commercially viable operations.

As demand for tilapia continues to create opportunities in the Ghanaian market, cage farming remains an important production system for strengthening domestic fish production and supporting the growth of the aquaculture industry.

Want to learn cage farming in practice? [ALS Academy](/training) will offer free training, on the farm in Akuse and online.`,
  },
];
