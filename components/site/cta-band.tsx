import { Scissors } from "lucide-react"
import { TrackedLink } from "@/components/tracked-link"
import { EVENTS } from "@/lib/analytics"

type Props = { title?: string; text?: string; placement?: string }

/** Closing call-to-action used at the end of most pages. */
export function CtaBand({
  title = "جاهز لثوبك القادم؟",
  text = "اختر القماش والتفصيل وأدخل مقاساتك، ويظهر لك السعر مباشرة قبل الإرسال.",
  placement = "cta_band",
}: Props) {
  return (
    <section className="navy-gradient py-16 text-white sm:py-20">
      <div className="container-site flex flex-col items-center text-center">
        <h2 className="type-h2">{title}</h2>
        <p className="mt-3 max-w-xl text-base text-silver text-pretty">{text}</p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <TrackedLink href="/design" event={EVENTS.designStart} properties={{ placement }} className="btn btn-primary">
            <Scissors className="size-5" aria-hidden="true" />
            احسب سعر ثوبك واطلب
          </TrackedLink>
          <TrackedLink href="/fabrics" event="cta_fabrics_click" properties={{ placement }} className="btn btn-outline-light">
            شاهد الأقمشة وأسعارها
          </TrackedLink>
        </div>
      </div>
    </section>
  )
}
