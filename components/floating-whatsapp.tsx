"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { Phone, Scissors } from "lucide-react"
import { CONTACT } from "@/lib/constants"
import { EVENTS, trackEvent } from "@/lib/analytics"

/**
 * Persistent order access:
 *  - mobile: thumb-reachable bottom bar (price and order + call)
 *  - desktop: floating order button
 * Hidden on /design, which has its own sticky order bar.
 */
export function FloatingWhatsApp() {
  const pathname = usePathname()
  if (pathname.startsWith("/design")) return null

  return (
    <>
      <div style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }} className="fixed inset-x-3 z-40 flex gap-2 rounded-2xl border border-white/10 bg-navy-deep/95 p-2 shadow-2xl backdrop-blur-md sm:hidden">
        <Link
          href="/design"
          onClick={() => trackEvent(EVENTS.designStart, { placement: "mobile_sticky_bar" })}
          className="btn btn-primary flex-1"
        >
          <Scissors className="size-5" aria-hidden="true" />
          احسب سعر ثوبك واطلب
        </Link>
        <a
          href={`tel:${CONTACT.phone}`}
          onClick={() => trackEvent(EVENTS.phoneClick, { placement: "mobile_sticky_bar" })}
          className="btn btn-outline-light px-4"
          aria-label="اتصال مباشر"
        >
          <Phone className="size-5" aria-hidden="true" />
        </a>
      </div>

      <Link
        href="/design"
        onClick={() => trackEvent(EVENTS.designStart, { placement: "desktop_floating" })}
        className="btn btn-primary fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-6 z-40 hidden shadow-xl sm:inline-flex"
      >
        <Scissors className="size-5" aria-hidden="true" />
        احسب سعر ثوبك واطلب
      </Link>
    </>
  )
}
