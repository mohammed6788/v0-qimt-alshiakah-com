"use client"

import { useId } from "react"
import { MEASUREMENT_FIELDS, type MeasurementKey } from "@/lib/tailoring"
import { thobeMarkup } from "@/lib/thobe-drawing"
import { cn } from "@/lib/utils"

type Mark = { d: string; at: [number, number] }

const MARKS: Record<MeasurementKey, Mark> = {
  length: { d: "M196 64 V454", at: [196, 330] },
  shoulder: { d: "M94 80 H226", at: [122, 80] },
  sleeve: { d: "M84 76 L26 260", at: [52, 178] },
  width: { d: "M106 160 H214", at: [132, 160] },
  neck: { d: "M126 74 Q160 104 194 74", at: [160, 42] },
  armhole: { d: "M216 148 L247 142", at: [262, 138] },
  midArm: { d: "M235 208 L267 202", at: [282, 198] },
  cuff: { d: "M254 272 L284 262", at: [300, 258] },
}

const HALF: Partial<Record<MeasurementKey, Mark>> = { sleeve: { d: "M84 76 L52 177", at: [60, 124] } }

/** Number shown both on the drawing and beside the matching field. */
export const measureNumber = (key: MeasurementKey) => MEASUREMENT_FIELDS.findIndex((f) => f.key === key) + 1

/** A thobe laid flat, showing where each measurement is taken. Tapping a number opens its field. */
export function MeasureDiagram({ active, onPick, half }: { active: MeasurementKey | null; onPick: (k: MeasurementKey) => void; half?: boolean }) {
  const uid = "m" + useId().replace(/[^a-zA-Z0-9]/g, "")
  const hint = MEASUREMENT_FIELDS.find((f) => f.key === active)
  const shown = MEASUREMENT_FIELDS.filter((f) => !half || (f.key !== "midArm" && f.key !== "cuff"))
  return (
    <figure className="rounded-2xl bg-ivory p-4" data-testid="measure-diagram">
      <figcaption className="text-center text-sm text-navy">
        <strong className="block">قِس ثوباً مضبوطاً عليك</strong>
        افرشه على سطح مستوٍ، وقِس بالإنش من طرف إلى طرف كما في الرسم، بدون مضاعفة العرض أو الكم.
      </figcaption>
      <svg viewBox="10 26 306 446" className="mx-auto mt-2 h-80 w-full sm:h-96" role="img" aria-label="أماكن القياس على الثوب">
        <g dangerouslySetInnerHTML={{ __html: thobeMarkup({ collar: "regular", sleeve: half ? "half_sleeve" : "plain" }, uid) }} />
        {shown.map(({ key }) => {
          const m = (half && HALF[key]) || MARKS[key]
          const on = active === key
          return (
            <g key={key} onClick={() => onPick(key)} className="cursor-pointer">
              <path d={m.d} fill="none" strokeWidth={on ? 4 : 2} strokeLinecap="round" className={cn(on ? "stroke-sky" : "stroke-navy")} strokeDasharray={on ? undefined : "5 4"} />
              <circle cx={m.at[0]} cy={m.at[1]} r={on ? 14 : 11} className={on ? "fill-sky" : "fill-navy"} />
              <text x={m.at[0]} y={m.at[1]} dy=".36em" textAnchor="middle" fontSize={on ? 16 : 13} fontWeight={700} fill="#fff">
                {measureNumber(key)}
              </text>
              <circle cx={m.at[0]} cy={m.at[1]} r={22} fill="transparent" />
            </g>
          )
        })}
      </svg>
      <p className="min-h-6 text-center text-sm font-semibold text-navy" aria-live="polite">
        {hint ? `${measureNumber(hint.key)}. ${hint.label}: ${hint.key === "sleeve" && half ? "من الكتف حتى نهاية نص الكم" : hint.hint}` : "اضغط على أي رقم لإدخال قياسه"}
      </p>
    </figure>
  )
}
