// ─────────────────────────────────────────────────────────────
// CUSTOMER REVIEWS — individual reviews on the shop's Google Maps listing.
//
// ⚠️ Copy the text EXACTLY as published on Google Maps. Never write, shorten
// the meaning of, translate or "improve" a review, and never guess a name,
// a star rating or a date. Leave a field out if you are not sure.
//
// How to fill a review:
//   1. Open its `url` on Google Maps.
//   2. Paste the reviewer's name as shown on Google into `author`.
//   3. Put the number of stars (1–5) in `rating`.
//   4. Paste the review text as-is into `text`.
//   5. Optional: `date` as Google shows it, e.g. "قبل شهرين".
//
// A review with no `text` is shown as a simple "read it on Google Maps" card.
// ─────────────────────────────────────────────────────────────

export type Review = {
  /** Direct link to the review on Google Maps (supplied by the owner). */
  url: string
  /** Reviewer name exactly as shown on Google Maps. */
  author?: string
  /** Stars given on Google Maps, 1 to 5. */
  rating?: 1 | 2 | 3 | 4 | 5
  /** Review text copied as-is from Google Maps. */
  text?: string
  /** As Google Maps shows it (e.g. "قبل شهرين"). */
  date?: string
}

export const REVIEWS: readonly Review[] = [
  // Copied as-is from the reviews on Google Maps (screenshots sent by the owner, 4 Dec 2026).
  // Each url was checked to open this exact reviewer's review.
  {
    url: "https://maps.app.goo.gl/7KVVLaCw8jx8qdxv5",
    author: "معين فايز عباس",
    rating: 5,
    text: "من أفضل الخياطين في المكلا بالتعامل والاحترام والشغل الممتاز اشكرهم كنت اعاني من كثير من الخياطين",
  },
  {
    url: "https://maps.app.goo.gl/Lm2H7HaXSdc1j36o9",
    author: "Jsjsjd Jejejdjjokhs",
    rating: 5,
    text: "افضل محل خياطه واقل واسعار",
  },
  {
    url: "https://maps.app.goo.gl/pgpAC9wgoGKSNURW9",
    author: "Ahlam Mohamed",
    rating: 3,
    text: "محل خياطة متميز بسرعة الانجاز والابداع",
  },
  {
    url: "https://maps.app.goo.gl/rCgXqEDZ9jC9mW7m8",
    author: "Ahmed Alfaqeeh",
    rating: 5,
    text: "افضل خياط في المكلا من ناحية الاسعار والخياطه😍😍😘😘❤️❤️\nلا يفوتكم 😍😍✨✨✨👑👑👑👑",
  },
]

/** Overall rating shown on the shop's Google Maps listing (as of 4 Dec 2026). Update when it changes. */
export const GOOGLE_RATING = 4.7

/**
 * A customer's thank-you message on WhatsApp, shared by the owner (4 Dec 2026), copied as-is.
 * No name, number or photo is shown: the photo's label carried the customer's name and phone.
 */
export const WHATSAPP_TESTIMONIAL = {
  text: "استلمته م شاء الله تبارك الله قماش ولون جذاب بارك الله لكم في عملكم ودمتُ سالمين🤍",
}
