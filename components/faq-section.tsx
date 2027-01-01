import Image from "next/image"
import { ChevronDown } from "lucide-react"
import { JsonLd } from "@/components/json-ld"
import { FAQ } from "@/lib/faq"

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
}

/** Home-page FAQ (native <details>, works without JavaScript) + FAQPage structured data. */
export function FaqSection() {
  return (
    <section id="faq" className="bg-white py-16 sm:py-24" aria-labelledby="faq-title">
      <JsonLd data={faqSchema} />
      <div className="container-site grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-12">
        <div>
          <p className="eyebrow !text-navy-soft">الأسئلة الشائعة</p>
          <h2 id="faq-title" className="type-h2 mt-2 text-navy">
            كل ما تحتاج معرفته قبل طلبك
          </h2>
          <p className="mt-3 text-muted-foreground text-pretty">عنوان المحل، أسعار التفصيل، المدة، أنواع القَصّات، المقاسات، والتوصيل لخارج المكلا.</p>
          <figure className="mt-6 overflow-hidden rounded-3xl bg-ivory">
            <span className="relative block aspect-[4/3] w-full">
              <Image src="/services-kids-thobe.webp" alt="ثوب أطفال أبيض بياقة سعودية وجيب صدر" fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover object-top" />
            </span>
            <figcaption className="px-5 py-4 font-semibold text-navy">نفصّل ثياب العرسان والأطفال حسب المقاس</figcaption>
          </figure>
        </div>
        <div className="space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-navy/10 bg-ivory px-5 open:bg-white open:shadow-sm">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-navy [&::-webkit-details-marker]:hidden">
                <h3 className="text-base">{f.q}</h3>
                <ChevronDown className="size-5 shrink-0 text-navy-soft transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="pb-5 text-muted-foreground text-pretty">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
