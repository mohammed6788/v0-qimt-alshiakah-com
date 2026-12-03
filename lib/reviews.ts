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
  // TODO(owner): paste author, rating and text from Google Maps for each review below.
  { url: "https://maps.app.goo.gl/7KVVLaCw8jx8qdxv5" },
  { url: "https://maps.app.goo.gl/Lm2H7HaXSdc1j36o9" },
  { url: "https://maps.app.goo.gl/pgpAC9wgoGKSNURW9" },
  { url: "https://maps.app.goo.gl/rCgXqEDZ9jC9mW7m8" },
]
