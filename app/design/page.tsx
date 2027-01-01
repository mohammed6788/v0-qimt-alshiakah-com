import type { Metadata } from "next"
import { pageOpenGraph } from "@/lib/seo"
import { DesignBuilder } from "@/components/design-builder"
import { PageHeader } from "@/components/site/page-header"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/breadcrumbs"

export const metadata: Metadata = {
  title: "تفصيل ثوب رجالي على مقاسك – سعودي وكويتي ويمني",
  description:
    "صمّم ثوبك الرجالي خطوة بخطوة: القماش، اللون، الياقة، الأكمام، الأزرار والمقاس، ثم أرسل طلب التفصيل جاهزاً عبر واتساب إلى قمة الشياكة في المكلا.",
  alternates: { canonical: "/design" },
  openGraph: pageOpenGraph("/design", "صمم ثوبك | قمة الشياكة"),
}

export default function DesignPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "صمم ثوبك", path: "/design" }])} />
      <PageHeader
        eyebrow="تجربة التفصيل"
        title="صمّم ثوبك على ذوقك"
        description="شاهد ثوبك وسعره يتغيران مع كل اختيار. أربع خطوات، ثم يصلنا طلبك جاهزاً عبر واتساب لنؤكده معك."
        breadcrumb={[{ href: "/design", label: "صمم ثوبك" }]}
        compact
      />
      <section className="bg-ivory pb-10 sm:pb-20">
        <div className="container-site">
          <DesignBuilder />
        </div>
      </section>
    </>
  )
}
