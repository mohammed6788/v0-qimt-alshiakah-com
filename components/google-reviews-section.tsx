"use client"

import { ArrowUpLeft, MapPin, MessageSquareQuote, Star } from "lucide-react"
import { CONTACT } from "@/lib/constants"
import { REVIEWS, type Review } from "@/lib/reviews"
import { trackEvent } from "@/lib/analytics"
import { cn } from "@/lib/utils"

const ORDINALS = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس"]

const linkProps = (i: number) => ({
  target: "_blank",
  rel: "noopener noreferrer",
  onClick: () => trackEvent("review_link_click", { index: i + 1 }),
})

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${rating} من 5 نجوم`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("size-4", n <= rating ? "fill-amber-400 text-amber-400" : "text-silver")} aria-hidden="true" />
      ))}
    </span>
  )
}

/** A review whose real text was copied from Google Maps into lib/reviews.ts. */
function QuotedReview({ review, i }: { review: Review; i: number }) {
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-navy/10 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        {review.rating ? <Stars rating={review.rating} /> : <span />}
        <MessageSquareQuote className="size-5 text-silver" aria-hidden="true" />
      </div>
      <blockquote className="mt-3 flex-1 whitespace-pre-line text-navy text-pretty">{review.text}</blockquote>
      <figcaption className="mt-4 border-t border-navy/10 pt-3">
        {review.author && <span className="block font-semibold text-navy">{review.author}</span>}
        {review.date && <span className="block text-xs text-muted-foreground">{review.date}</span>}
        <a
          href={review.url}
          {...linkProps(i)}
          aria-label={`عرض تقييم ${review.author ?? `العميل ${ORDINALS[i] ?? i + 1}`} على Google Maps (يفتح في نافذة جديدة)`}
          className="mt-2 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-navy-soft underline-offset-4 hover:text-navy hover:underline"
        >
          عرض التقييم على Google Maps
          <ArrowUpLeft className="size-4" aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  )
}

/** Fallback while the review text has not been copied yet: a link card only. */
function LinkOnlyReview({ review, i }: { review: Review; i: number }) {
  return (
    <a
      href={review.url}
      {...linkProps(i)}
      aria-label={`اقرأ تقييم العميل ${ORDINALS[i] ?? i + 1} على Google Maps (يفتح في نافذة جديدة)`}
      className="group relative flex h-full min-h-20 items-center gap-4 rounded-2xl border border-navy/10 bg-white p-4 shadow-sm transition-[border-color,box-shadow] hover:border-sky hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky sm:min-h-36 sm:flex-col sm:items-start sm:justify-between sm:gap-6 sm:p-5"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy text-sky">
        <MessageSquareQuote className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 sm:flex-none">
        <span className="block font-semibold text-navy">تقييم العميل {ORDINALS[i] ?? i + 1}</span>
        <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-navy-soft group-hover:text-navy">
          اقرأ التقييم على Google Maps
          <ArrowUpLeft className="size-4" aria-hidden="true" />
        </span>
      </span>
      <span className="num text-2xl font-bold text-silver sm:absolute sm:left-5 sm:top-5 sm:text-3xl" aria-hidden="true">
        {String(i + 1).padStart(2, "0")}
      </span>
    </a>
  )
}

/**
 * Real customer reviews from the shop's Google Maps listing (data: lib/reviews.ts).
 * Text, name and stars appear only once they are copied as-is from Google Maps;
 * until then each review is a link to read it on Google.
 */
export function GoogleReviewsSection() {
  const hasText = REVIEWS.some((r) => r.text?.trim())
  return (
    <section id="reviews" className="bg-ivory py-16 sm:py-24" aria-labelledby="reviews-title">
      <div className="container-site">
        <div className="max-w-2xl">
          <p className="eyebrow !text-navy-soft">من Google Maps</p>
          <h2 id="reviews-title" className="type-h2 mt-2 text-navy">
            آراء عملائنا وتقييماتهم
          </h2>
          <p className="mt-3 text-muted-foreground text-pretty">
            تجارب حقيقية كتبها عملاؤنا بأنفسهم على خرائط Google. اضغط على أي تقييم لقراءته كاملاً كما نُشر.
          </p>
        </div>

        <ul className={cn("mt-8 grid gap-4 sm:grid-cols-2", hasText ? "lg:grid-cols-2" : "lg:grid-cols-4")}>
          {REVIEWS.map((review, i) => (
            <li key={review.url}>
              {review.text?.trim() ? <QuotedReview review={review} i={i} /> : <LinkOnlyReview review={review} i={i} />}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href={CONTACT.mapsAllReviews}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("reviews_all_click")}
            className="btn btn-navy justify-center"
          >
            <MapPin className="size-5" aria-hidden="true" />
            عرض جميع التقييمات على Google Maps
          </a>
          <p className="text-sm text-muted-foreground">تُفتح التقييمات في خرائط Google.</p>
        </div>
      </div>
    </section>
  )
}
