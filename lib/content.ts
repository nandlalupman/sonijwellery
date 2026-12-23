import { collections, products, productUrl, collectionUrl } from "./catalogue";
export const business = {
  team: ["Prashant Soni", "Nandlal Upman"],
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "Belzarelle9@gmail.com",
  phone: "+91 70144 68824",
};
export const social = process.env.NEXT_PUBLIC_INSTAGRAM;
export const site =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://sonijwellery.vercel.app"
    : "http://localhost:3000");
export const journal = [
  {
    id: "ornament",
    name: "The return of ornament",
    image: "relief",
    tag: "Inspiration",
    paragraphs: [
      "Look at the edge of a ring. Before the eye reaches its centre, it crosses a landscape of beads, ridges and shadows. It is here, in the smallest details, that antique-inspired jewellery finds its character.",
      "A border of tiny circles can soften a severe outline. A carved leaf draws the eye around a curve. In the Alloro cuff, space between the leaves gives each one a shadow of its own.",
      "Try turning a piece slowly in daylight. The details that disappear in full sun may be the first to emerge when the light falls across the surface.",
    ],
  },
  {
    id: "statement",
    name: "A study in balance",
    image: "portrait",
    tag: "Styling",
    paragraphs: [
      "Start with the first thing you want someone to notice. A pair of drop earrings frames the face differently with hair swept up, where every movement draws a little arc of light.",
      "For a wide cuff, turn back a shirt sleeve just above the wrist. Leave a narrow space between cloth and metal so that the silhouette remains clear.",
      "If you add a second piece, borrow one detail from the first. The soft curve of a pendant might find its echo in a rounded hoop.",
    ],
  },
  {
    id: "rome",
    name: "Rome in miniature",
    image: "coin",
    tag: "Design notes",
    paragraphs: [
      "A medallion holds an entire composition in a circle. The line of a forehead, the broken rhythm of a wreath, a border made of dots. Each element has a place.",
      "The Roman Edit takes its cues from these small studies in relief. Look for a similar rhythm in the repetition of leaves on the Alloro cuff and the broad flutes of the Onda hoops.",
      "On the body, the scale shifts again. A chain moves, a profile turns and a small circle of light becomes the focal point of a simple linen shirt.",
    ],
  },
  {
    id: "care",
    name: "Between wears",
    image: "bag",
    tag: "Jewellery care",
    paragraphs: [
      "Choose a dedicated place to put your jewellery at the end of the day. A small tray lined with soft fabric is a useful first stop before individual storage.",
      "Fasten chains before laying them flat. Separate pieces in soft pouches so raised edges cannot rub against delicate surfaces.",
      "Cleaning depends on the precise material and setting. Check the care instructions for your piece before applying water, heat or any cleaning solution. If a setting feels loose, set it aside for a jeweller to inspect.",
    ],
  },
];
export const info: Record<string, string[][]> = {
  "/faq": [
    [
      "Can I purchase a piece?",
      "This is a demonstration boutique. You can explore designs, save favourites and preview checkout. Ordering and payment are unavailable.",
    ],
    [
      "How do I choose a size?",
      "Open the size guide on a ring or bracelet page. Sizes illustrate the selection process and must be confirmed for any final design.",
    ],
    [
      "Are the pieces antiques?",
      "These are contemporary design concepts inspired by historical ornament. No antique origin is implied.",
    ],
    [
      "Where are my favourites saved?",
      "Your wishlist and bag are stored in this browser on this device.",
    ],
  ],
  "/shipping-returns": [
    [
      "Delivery",
      "No orders are dispatched from this preview. Destinations, costs and delivery estimates are awaiting confirmation.",
    ],
    [
      "Returns",
      "Return windows, eligibility and instructions will be published with the approved store policy.",
    ],
  ],
  "/privacy": [
    [
      "Virtual Mirror",
      "If you choose a photo or enable the camera, the mirror processes images and temporary placement points in your browser. It does not upload or save them or identify you.",
    ],
    [
      "Your browser",
      "The preview saves bag items, gift preferences and messages, wishlist groups, comparison choices and up to eight recently viewed product IDs in this browser. Avoid sensitive details in gift messages. You can remove items in the boutique or clear site data in your browser. The introduction uses session storage.",
    ],
    [
      "Forms",
      "Checkout details stay in the page and are discarded on leaving. Newsletter sign-up is available only when a subscription service is connected.",
    ],
    [
      "Policy status",
      "This describes the preview only. A full privacy policy is pending review.",
    ],
  ],
  "/terms": [
    [
      "Boutique preview",
      "The catalogue, imagery, sizes and euro prices illustrate a shopping experience. They are not offers for sale.",
    ],
    [
      "Orders",
      "There is no payment processing or order fulfilment in this version. Final terms of sale are pending approval.",
    ],
  ],
  "/contact": [
    [
      "Customer care",
      "For help with a design, size or gift, call us or include the name of the piece in your email.",
    ],
  ],
  "/jewellery-care": journal[3].paragraphs.map((s, i) => [
    ["A place for each piece", "Storage", "Cleaning"][i],
    s,
  ]),
};
export const shopLinks = {
  "/virtual-try-on": "Virtual Mirror",
  "/jewellery": "All Jewellery",
  "/new-arrivals": "New Arrivals",
  "/antique-edit": "Antique Edit",
};
export const worldLinks = {
  "/our-world": "Our World",
  "/about": "About BELZARELLE",
  "/journal": "Journal",
};
export const careLinks = {
  "/contact": "Contact",
  "/faq": "FAQ",
  "/shipping-returns": "Shipping and Returns",
  "/jewellery-care": "Jewellery Care",
};
import { destinations } from "./discovery";
export const pages: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(destinations).map(([path, d]) => [path, d.name]),
  ),
  ...shopLinks,
  ...worldLinks,
  ...careLinks,
  "/privacy": "Privacy Policy",
  "/terms": "Terms and Conditions",
  "/wishlist": "Wishlist",
  "/bag": "Shopping Bag",
  "/checkout": "Checkout",
  "/search": "Search",
  "/collections": "Collections",
  ...Object.fromEntries(products.map((p) => [productUrl(p), p.name])),
  ...Object.fromEntries(collections.map((c) => [collectionUrl(c.id), c.name])),
  ...Object.fromEntries(journal.map((a) => ["/journal/" + a.id, a.name])),
};
