"use client"

import { ArrowUpLeft, MapPin, Quote, Star } from "lucide-react"
import { WhatsAppIcon } from "@/components/site/brand-icons"
import { CONTACT } from "@/lib/constants"
import { GOOGLE_RATING, REVIEWS, WHATSAPP_TESTIMONIAL, type Review } from "@/lib/reviews"
import { trackEvent } from "@/lib/analytics"
import { cn } from "@/lib/utils"

const ORDINALS = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس"]

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${rating} من 5 نجوم`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("size-4", n <= rating ? "fill-amber-400 text-amber-400" : "fill-silver-light text-silver", className)} aria-hidden="true" />
      ))}
    </span>
  )
}

/** One Google Maps review: stars, the exact text, the reviewer's name and a link to it on Google. */
function ReviewCard({ review, i }: { review: Review; i: number }) {
  const who = review.author ?? `العميل ${ORDINALS[i] ?? i + 1}`
  return (
    <li className="flex">
      <figure className="relative flex w-full flex-col rounded-3xl border border-navy/10 bg-white p-5 shadow-[0_1px_2px_rgba(1,29,69,0.04)] sm:p-6">
        <Quote className="absolute left-5 top-5 size-8 text-sky-soft" aria-hidden="true" />
        {review.rating ? <Stars rating={review.rating} /> : null}
        {review.text ? (
          <blockquote className="mt-4 flex-1 whitespace-pre-line text-[1.0625rem] leading-relaxed text-navy text-pretty">{review.text}</blockquote>
        ) : (
          <p className="mt-4 flex-1 text-muted-foreground">اقرأ هذا التقييم كما نُشر على خرائط Google.</p>
        )}
        <figcaption className="mt-5 flex items-center gap-3 border-t border-navy/10 pt-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy font-bold text-sky" aria-hidden="true">
            {who.trim().charAt(0)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-navy" dir="auto">{who}</span>
            <span className="block text-xs text-muted-foreground">تقييم على خرائط Google</span>
          </span>
        </figcaption>
        <a
          href={review.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("review_link_click", { index: i + 1 })}
          aria-label={`عرض تقييم ${who} على Google Maps (يفتح في نافذة جديدة)`}
          className="mt-3 inline-flex min-h-10 items-center gap-1 self-start text-sm font-semibold text-navy-soft underline-offset-4 hover:text-navy hover:underline"
        >
          عرض التقييم على Google Maps
          <ArrowUpLeft className="size-4" aria-hidden="true" />
        </a>
      </figure>
    </li>
  )
}

/** A customer's WhatsApp thank-you message, shown as a chat bubble (no name, no photo). */
function WhatsAppCard() {
  return (
    <li className="flex">
      <figure className="flex w-full flex-col rounded-3xl bg-navy p-5 text-white shadow-[0_20px_40px_-24px_rgba(1,29,69,0.45)] sm:p-6">
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-[#25D366] px-3 py-1 text-xs font-semibold text-white">
          <WhatsAppIcon className="size-3.5" />
          رسالة من عميل على واتساب
        </span>
        <blockquote className="relative mt-5 flex-1 self-stretch rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-4 py-3 text-[1.0625rem] leading-relaxed text-[#111b21] text-pretty">
          {WHATSAPP_TESTIMONIAL.text}
          <span className="mt-1 block text-start text-[11px] text-[#667781]" aria-hidden="true">
            ✓✓
          </span>
        </blockquote>
        <figcaption className="mt-5 border-t border-white/15 pt-3 text-sm text-silver">بعد استلام طلبه من قمة الشياكة</figcaption>
      </figure>
    </li>
  )
}

/**
 * Real customer reviews (data: lib/reviews.ts): Google Maps reviews copied as-is with a link
 * to each one, the listing's overall rating, and a customer's WhatsApp message.
 */
export function GoogleReviewsSection() {
  return (
    <section id="reviews" className="bg-ivory py-16 sm:py-24" aria-labelledby="reviews-title">
      <div className="container-site">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow !text-navy-soft">من Google Maps وواتساب</p>
            <h2 id="reviews-title" className="type-h2 mt-2 text-navy">
              آراء عملائنا وتقييماتهم
            </h2>
            <p className="mt-3 text-muted-foreground text-pretty">تجارب حقيقية كتبها عملاؤنا بأنفسهم، منقولة كما نُشرت.</p>
          </div>
          <a
            href={CONTACT.mapsAllReviews}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("reviews_all_click", { placement: "rating_box" })}
            className="flex shrink-0 items-center gap-4 self-start rounded-3xl border border-navy/10 bg-white px-5 py-4 shadow-sm transition-shadow hover:shadow-md sm:self-auto"
            aria-label={`تقييمنا ${GOOGLE_RATING} من 5 على خرائط Google، عرض جميع التقييمات (يفتح في نافذة جديدة)`}
          >
            <span className="num text-4xl font-bold leading-none text-navy">{GOOGLE_RATING.toFixed(1)}</span>
            <Star className="size-8 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="text-sm font-medium leading-snug text-muted-foreground">
              من 5
              <span className="block">على خرائط Google</span>
            </span>
          </a>
        </div>

        <ul className="cards-centered mt-8 [--cards-gap:1rem]">
          {REVIEWS.map((review, i) => (
            <ReviewCard key={review.url} review={review} i={i} />
          ))}
          <WhatsAppCard />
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
