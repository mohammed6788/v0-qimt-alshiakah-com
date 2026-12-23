"use client"

import { useRef, useState } from "react"
import { MeasureDiagram, measureNumber } from "@/components/design/measure-diagram"
import {
  MEASUREMENT_FIELDS,
  MEASUREMENT_UNIT,
  USUAL_MEASUREMENTS,
  measurementError,
  normalizeDigits,
  requiredMeasurements,
  type MeasureContext,
  type MeasurementKey,
  type Measurements,
} from "@/lib/tailoring"
import { cn } from "@/lib/utils"

type Props = {
  value: Measurements
  onChange: (m: Measurements) => void
  /** When true, required fields show validation messages. */
  showErrors?: boolean
  /** When false, empty fields are allowed and only filled values are checked. */
  enforceRequired?: boolean
  /** Thobe choices that change which measurements are needed and their usual range. */
  context?: MeasureContext
  /** Drawing that shows where each measurement is taken. */
  diagram?: boolean
}

/** Measurement inputs (inches). Required fields are marked; others are optional. */
export function MeasurementFields({ value, onChange, showErrors, enforceRequired = true, context, diagram = true }: Props) {
  const [active, setActive] = useState<MeasurementKey | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const half = context?.sleeve === "half_sleeve"
  const needed = requiredMeasurements(context?.sleeve)
  return (
    <div ref={root} className="mt-5 space-y-5">
    {diagram && (
      <MeasureDiagram
        active={active}
        half={half}
        onPick={(k) => {
          setActive(k)
          root.current?.querySelector<HTMLInputElement>(`input[name=m_${k}]`)?.focus()
        }}
      />
    )}
    <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4">
      {MEASUREMENT_FIELDS.map((f) => {
        const basic = needed.includes(f.key)
        // Basic fields are mandatory only where enforced (designer). On /measurements one value
        // is enough ("اكتب ما تعرفه منها"), so they carry no asterisk there.
        const required = basic && enforceRequired
        const err = showErrors ? measurementError(f.key, value[f.key], required, context) : ""
        return (
          <label key={f.key} className="block min-w-0">
            <span className="field-label">
              {diagram && <span className="num me-1.5 inline-flex size-5 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">{measureNumber(f.key)}</span>}
              {f.label}
              {required ? (
                <span className="text-destructive"> *</span>
              ) : basic ? null : (
                <span className="text-xs font-normal text-muted-foreground"> (اختياري)</span>
              )}
            </span>
            <span className="relative block">
              <input
                className={cn("field-input pe-4 ps-12", err && "border-destructive")}
                inputMode="decimal"
                dir="ltr"
                name={`m_${f.key}`}
                onFocus={() => setActive(f.key)}
                aria-invalid={!!err}
                aria-required={required}
                value={value[f.key] ?? ""}
                onChange={(e) =>
                  onChange({ ...value, [f.key]: normalizeDigits(e.target.value).replace(/[^\d.]/g, "").slice(0, 5) })
                }
                aria-describedby={`hint-${f.key}`}
              />
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-silver-dark">{MEASUREMENT_UNIT}</span>
            </span>
            <span id={`hint-${f.key}`} className={cn("mt-1 block text-xs", err ? "font-semibold text-destructive" : "text-muted-foreground")}>
              {err || (f.key === "sleeve" && half ? "من الكتف حتى نهاية نص الكم" : f.hint)}
              {!err && context?.audience === "men" && !half && (
                <span className="num block text-navy-soft">
                  المعتاد من {USUAL_MEASUREMENTS[f.key][0]} إلى {USUAL_MEASUREMENTS[f.key][1]}
                </span>
              )}
            </span>
          </label>
        )
      })}
    </div>
    </div>
  )
}
