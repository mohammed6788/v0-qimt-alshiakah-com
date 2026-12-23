"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { Check, ChevronDown, Info, Minus, Plus, ShieldCheck, Sparkles, Store, UserPlus, UserRoundCheck } from "lucide-react"
import { FabricImage } from "@/components/fabric-image"
import { MeasurementFields } from "@/components/design/measurement-fields"
import { PRODUCTS, SHOW_PRICES, colorCount, colorOptionLabel, getProduct } from "@/lib/constants"
import {
  BUTTONS,
  COLLARS,
  FABRIC_COLORS,
  PATTERNS,
  POCKETS,
  SLEEVES,
  THOBE_STYLES,
  USUAL_CUT,
  measurementsError,
  optionLabel,
  samePhone,
  validatePhone,
  type MeasurementProfile,
  type Measurements,
  type Option,
} from "@/lib/tailoring"
import { AUDIENCES, quoteSar, quoteText, quoteThobe, type Audience, type Quote } from "@/lib/pricing"
import { cn } from "@/lib/utils"
import { gaEvent, trackEvent } from "@/lib/analytics"

// ── Design state ─────────────────────────────────────────────
export type NewMode = "enter" | "whatsapp" | "visit"
export type ReturningMode = "shop" | "device"

export type DesignState = {
  audience: "" | Audience
  fabric: string
  color: string
  customColor: string
  pattern: string
  style: string
  collar: string
  sleeve: string
  buttons: string
  pocket: string
  extrasNote: string
  quantity: number
  // measurements
  customerType: "" | "new" | "returning"
  newMode: "" | NewMode
  returningMode: "" | ReturningMode
  measurements: Measurements
  registeredPhone: string
  deviceVerified: boolean
}

export const initialDesign: DesignState = {
  audience: "",
  fabric: "",
  color: "",
  customColor: "",
  pattern: "",
  style: "",
  collar: "",
  sleeve: "",
  buttons: "",
  pocket: "",
  extrasNote: "",
  quantity: 1,
  customerType: "",
  newMode: "",
  returningMode: "",
  measurements: {},
  registeredPhone: "",
  deviceVerified: false,
}

export type SectionProps = {
  st: DesignState
  set: (patch: Partial<DesignState>) => void
  showErrors?: boolean
}

/** Colors allowed for the chosen fabric (all colors until the shop confirms a list). */
/** Readable name of the chosen color (photographed fabric color, approved color, or free text). */
export function colorName(fabric: string, color: string, customColor: string) {
  if (color === "other") return customColor.trim() || "لون آخر"
  const photo = getProduct(fabric)?.colorOptions?.find((o) => o.id === color)
  if (photo) return colorOptionLabel(photo)
  return FABRIC_COLORS.find((c) => c.id === color)?.label ?? ""
}

/** Color ids valid for a fabric (used to drop a color when the fabric changes). */
function allowedColorIds(fabric: string) {
  const photos = getProduct(fabric)?.colorOptions
  if (photos?.length) return [...photos.map((o) => o.id), "other"]
  return colorsFor(fabric).list.map((c) => c.id)
}

export function colorsFor(fabric: string) {
  const confirmedIds = getProduct(fabric)?.colors
  if (!confirmedIds?.length) return { list: FABRIC_COLORS, confirmed: false }
  // A fabric whose color is fixed (e.g. Japanese white) offers only that color.
  return { list: FABRIC_COLORS.filter((c) => confirmedIds.includes(c.id)), confirmed: true }
}

/** Validates a ?fabric= catalog slug. */
export function fabricFromParam(slug: string | null): string | null {
  return slug && getProduct(slug) ? slug : null
}

/** Human-readable fabric name for the summary and the WhatsApp message. */
export function fabricLabel(fabric: string) {
  return getProduct(fabric)?.title ?? ""
}

// ── Validation per section ───────────────────────────────────
export type SectionKey = "fabric" | "color" | "collar" | "sleeve" | "buttons" | "pocket" | "measure"

export function sectionError(key: SectionKey, st: DesignState): string {
  switch (key) {
    case "fabric":
      if (!st.audience) return "حدد هل الثوب رجالي أو ولادي"
      return st.fabric ? "" : "اختر القماش"
    case "color":
      if (!st.color) return "اختر اللون"
      if (st.color === "other" && !st.customColor.trim()) return "اكتب اللون المطلوب"
      return ""
    case "collar":
      if (!st.style) return "اختر نوع التفصيل"
      return st.collar ? "" : "اختر نوع الياقة"
    case "sleeve":
      return st.sleeve ? "" : "اختر تصميم الأكمام"
    case "buttons":
      return st.buttons ? "" : "اختر نوع الأزرار"
    case "pocket":
      if (!st.pocket) return "اختر نوع الجيب"
      return st.quantity >= 1 && st.quantity <= 20 ? "" : "الكمية بين 1 و 20"
    case "measure":
      if (!st.customerType) return "حدد إن كنت عميلاً جديداً أو سابقاً"
      if (st.customerType === "new") {
        if (!st.newMode) return "اختر طريقة تزويدنا بالمقاسات"
        if (st.newMode === "enter" && measurementsError(st.measurements, st))
          return "أكمل المقاسات المطلوبة (*) وتأكد أن كل قيمة منطقية"
        return ""
      }
      if (!st.returningMode) return "اختر مكان حفظ مقاساتك"
      if (st.returningMode === "shop") return validatePhone(st.registeredPhone).ok ? "" : "اكتب رقم الجوال المسجّل لدينا بشكل صحيح"
      return st.deviceVerified ? "" : "تحقق من رقم جوالك لاستخدام المقاسات المحفوظة"
  }
}

// ── Building blocks ──────────────────────────────────────────
function Tile({
  selected,
  onSelect,
  className,
  children,
  label,
}: {
  selected: boolean
  onSelect: () => void
  className?: string
  children: React.ReactNode
  label?: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      onClick={onSelect}
      className={cn(
        "relative flex rounded-2xl border text-start transition-[border-color,background-color,box-shadow] duration-200",
        selected ? "border-navy bg-sky-soft shadow-[0_0_0_1px_var(--navy)]" : "border-navy/12 bg-white hover:border-navy/35",
        className,
      )}
    >
      {children}
      {selected && (
        <span className="absolute left-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-navy text-white">
          <Check className="size-4" aria-hidden="true" />
        </span>
      )}
    </button>
  )
}

export function ImageOptionGrid({
  options,
  value,
  onChange,
  label,
  cols = "grid-cols-2 sm:grid-cols-3",
}: {
  options: Option[]
  value: string
  onChange: (id: string) => void
  label: string
  cols?: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("grid gap-3", cols)}>
      {options.map((o) => (
        <Tile key={o.id} selected={value === o.id} onSelect={() => onChange(o.id)} label={o.hint ? `${o.label} – ${o.hint}` : o.label} className="flex-col items-center p-3">
          {o.image && (
            <span className="relative block aspect-square w-full max-w-[120px] overflow-hidden rounded-xl bg-white">
              <Image src={o.image} alt="" fill sizes={OPTION_IMAGE_SIZES} className="object-contain p-1" />
            </span>
          )}
          <span className="mt-2 text-center font-medium text-navy">{o.label}</span>
          {o.hint && <span className="text-center text-xs text-muted-foreground">{o.hint}</span>}
        </Tile>
      ))}
    </div>
  )
}

function TextOptionGrid({ options, value, onChange, label }: { options: Option[]; value: string; onChange: (id: string) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-3">
      {options.map((o) => (
        <Tile key={o.id} selected={value === o.id} onSelect={() => onChange(o.id)} className="min-h-14 items-center px-4 py-3">
          <span className="pe-7 font-medium text-navy">{o.label}</span>
        </Tile>
      ))}
    </div>
  )
}

function ErrorText({ show, text }: { show?: boolean; text: string }) {
  if (!show || !text) return null
  return (
    <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-destructive" role="alert">
      {text}
    </p>
  )
}

/** Rendered size of the collar/cuff/placket/pocket drawings — shared with their preloading in the designer. */
export const OPTION_IMAGE_SIZES = "120px"

function SubHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="type-title mb-3 mt-6 text-navy first:mt-0">{children}</h3>
}

/** Reminder that availability and details are confirmed by the shop. */
export function AvailabilityNotice({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-start gap-2.5 rounded-2xl bg-sky-soft px-4 py-3 text-sm text-navy", className)} data-testid="availability-notice">
      <Info className="mt-0.5 size-4 shrink-0 text-navy-soft" aria-hidden="true" />
      <span>توفّر القماش واللون وتفاصيل التفصيل يؤكدها فريقنا معك قبل اعتماد الطلب.</span>
    </p>
  )
}

// ── Sections ─────────────────────────────────────────────────
function TilePrice({ quote }: { quote: Quote }) {
  const sar = quoteSar(quote)
  return (
    <span className="num block text-sm font-bold text-navy">
      {quoteText(quote)}
      {sar && <span className="block text-xs font-medium text-muted-foreground">{sar}</span>}
    </span>
  )
}

/** Fills the whole cut with the shop's most ordered choices in one tap; each can still be changed. */
export function UsualCutButton({ st, set }: SectionProps) {
  const on = (Object.keys(USUAL_CUT) as (keyof typeof USUAL_CUT)[]).every((k) => st[k] === USUAL_CUT[k])
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        trackEvent("usual_cut", { placement: "design_builder" })
        set(USUAL_CUT)
      }}
      className={cn("flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-start transition-colors", on ? "border-navy bg-sky-soft" : "border-sky bg-white hover:bg-sky-soft")}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy text-sky">
        {on ? <Check className="size-6" aria-hidden="true" /> : <Sparkles className="size-6" aria-hidden="true" />}
      </span>
      <span>
        <span className="block font-semibold text-navy">التفصيل المعتاد بضغطة واحدة</span>
        <span className="block text-sm text-muted-foreground">سعودي، رقبة عادي، كم سادة، مثلث سحاب، جيب رسمي. ويمكنك تغيير أي تفصيلة.</span>
      </span>
    </button>
  )
}

// Lets the customer narrow the fabrics down without asking anyone. Built only from
// what the owner confirmed: specs, tags and prices in lib/constants.ts.
const FABRIC_FINDER: { id: string; label: string; fabrics: string[] | null }[] = [
  { id: "all", label: "الكل", fabrics: null },
  { id: "popular", label: "الأكثر طلباً", fabrics: ["bisht-threads", "semiramis-pure", "musahham"] },
  { id: "formal", label: "رسمي ومناسبات", fabrics: ["japanese-white", "honeycomb-formal"] },
  { id: "summer", label: "صيفي وخفيف", fabrics: ["semiramis-pure", "korean-striped"] },
  { id: "budget", label: "الأوفر سعراً", fabrics: ["semiramis-pure", "chinese-premium"] },
]

export function FabricSection({ st, set, showErrors }: SectionProps) {
  const [finder, setFinder] = useState("all")
  const wanted = FABRIC_FINDER.find((f) => f.id === finder)?.fabrics
  const shown = wanted ? PRODUCTS.filter((p) => wanted.includes(p.slug)) : PRODUCTS
  const pick = (id: string) => {
    // Drop a color that is not offered for the new fabric.
    const keepColor = !st.color || allowedColorIds(id).includes(st.color)
    // A fabric with a built-in pattern (e.g. honeycomb) preselects it.
    // Leaving such a fabric drops its pattern, so it never follows into another fabric's order.
    const previous = getProduct(st.fabric)?.pattern
    const natural = getProduct(id)?.pattern ?? (previous && st.pattern === previous ? "" : undefined)
    if (id !== st.fabric) gaEvent("select_fabric", { fabric: id, placement: "design_builder" })
    set({ fabric: id, ...(keepColor ? {} : { color: "", customColor: "" }), ...(natural !== undefined ? { pattern: natural } : {}) })
  }
  return (
    <>
      <SubHeading>الثوب لمن؟</SubHeading>
      <div role="radiogroup" aria-label="الثوب لمن؟" className="grid grid-cols-2 gap-3">
        {AUDIENCES.map((a) => (
          <Tile key={a.id} selected={st.audience === a.id} onSelect={() => set({ audience: a.id })} className="min-h-14 items-center px-4 py-3">
            <span className="pe-7 font-medium text-navy">{a.label}</span>
          </Tile>
        ))}
      </div>
      <SubHeading>نوع القماش</SubHeading>
      <div role="group" aria-label="تصفية الأقمشة" className="mb-4 flex flex-wrap gap-2">
        {FABRIC_FINDER.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={finder === f.id}
            onClick={() => setFinder(f.id)}
            className={cn(
              "min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors",
              finder === f.id ? "border-navy bg-navy text-white" : "border-navy/15 bg-white text-navy hover:border-navy/35",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div role="radiogroup" aria-label="نوع القماش" className="grid gap-3 sm:grid-cols-2">
        {shown.map((p) => (
          <Tile key={p.slug} selected={st.fabric === p.slug} onSelect={() => pick(p.slug)} label={p.title} className="min-h-20 items-center gap-3 p-2.5">
            <span className="relative block size-16 shrink-0 overflow-hidden rounded-xl bg-silver-light">
              <FabricImage product={p} sizes="64px" compact />
            </span>
            <span className="min-w-0 pe-7">
              <span className="block font-semibold text-navy">{p.title}</span>
              <span className="block text-xs text-muted-foreground">{p.description}</span>
              {SHOW_PRICES && <TilePrice quote={quoteThobe({ fabric: p.slug, audience: st.audience, sleeve: st.sleeve })!} />}
            </span>
          </Tile>
        ))}
      </div>
      <AvailabilityNotice className="mt-4" />
      <Link href="/fabrics" className="mt-3 inline-block text-sm font-semibold text-navy-soft underline-offset-4 hover:underline">
        تفاصيل كل الأقمشة
      </Link>
      <ErrorText show={showErrors} text={sectionError("fabric", st)} />
    </>
  )
}

export function ColorSection({ st, set, showErrors }: SectionProps) {
  const { list, confirmed } = colorsFor(st.fabric)
  const photos = getProduct(st.fabric)?.colorOptions
  if (photos?.length) {
    return (
      <>
        <p className="mb-4 text-sm text-muted-foreground">
          ألوان {fabricLabel(st.fabric)} المتوفرة ({colorCount(photos.length)}). يؤكد فريقنا توفّر اللون قبل اعتماد الطلب.
        </p>
        <SubHeading>اللون</SubHeading>
        <div role="radiogroup" aria-label="اللون المطلوب" className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3">
          {photos.map((o) => (
            <Tile key={o.id} selected={st.color === o.id} onSelect={() => set({ color: o.id })} label={colorOptionLabel(o)} className="flex-col overflow-hidden p-0">
              <span className="relative block aspect-[4/3] w-full">
                <Image src={o.image} alt="" fill sizes="(max-width: 640px) 33vw, 20vw" className="object-cover" />
              </span>
              <span className="px-1 py-2 text-center text-xs font-medium leading-snug text-navy sm:text-sm">
                <span className="num text-muted-foreground">{o.number}</span> · {o.label}
              </span>
            </Tile>
          ))}
          <Tile selected={st.color === "other"} onSelect={() => set({ color: "other" })} label="لون آخر" className="items-center justify-center p-3 text-center">
            <span className="text-sm font-medium text-navy">لون آخر</span>
          </Tile>
        </div>
        {st.color === "other" && (
          <label className="mt-4 block">
            <span className="field-label">اكتب اللون المطلوب</span>
            <input className="field-input" maxLength={40} value={st.customColor} onChange={(e) => set({ customColor: e.target.value })} placeholder="مثال: زيتي فاتح" />
          </label>
        )}
        <PatternPicker st={st} set={set} />
        <ErrorText show={showErrors} text={sectionError("color", st)} />
      </>
    )
  }
  return (
    <>
      <p className="mb-4 text-sm text-muted-foreground">
        {confirmed
          ? `اللون المعتمد لـ${fabricLabel(st.fabric)}.`
          : "ألواننا المعتمدة. يؤكد فريقنا توفّر اللون في القماش المختار قبل اعتماد الطلب."}
      </p>
      <SubHeading>اللون</SubHeading>
      <div role="radiogroup" aria-label="اللون المطلوب" className="grid grid-cols-4 gap-2 sm:gap-3">
        {list.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={st.color === c.id}
            onClick={() => set({ color: c.id })}
            className={cn(
              "flex flex-col items-center gap-2 rounded-2xl border px-1 py-3 transition-colors",
              st.color === c.id ? "border-navy bg-sky-soft shadow-[0_0_0_1px_var(--navy)]" : "border-navy/12 hover:border-navy/35",
            )}
          >
            <span className="size-10 rounded-full border border-navy/15 shadow-inner sm:size-12" style={{ background: c.swatch }} aria-hidden="true" />
            <span className="text-center text-xs font-medium leading-snug text-navy sm:text-sm">{c.label}</span>
          </button>
        ))}
      </div>
      {st.color === "other" && (
        <label className="mt-4 block">
          <span className="field-label">اكتب اللون المطلوب</span>
          <input className="field-input" maxLength={40} value={st.customColor} onChange={(e) => set({ customColor: e.target.value })} placeholder="مثال: زيتي فاتح" />
        </label>
      )}
      <PatternPicker st={st} set={set} />
      <ErrorText show={showErrors} text={sectionError("color", st)} />
    </>
  )
}

function PatternPicker({ st, set }: SectionProps) {
  return (
    <details className="group mt-6 rounded-2xl border border-navy/12 p-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-navy [&::-webkit-details-marker]:hidden">
        <span>
          نقشة النسيج (اختياري)
          {st.pattern && <span className="ms-2 text-sm font-medium text-navy-soft">{optionLabel(PATTERNS, st.pattern)}</span>}
        </span>
        <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <p id="pattern-help" className="mb-3 mt-3 text-sm text-muted-foreground text-pretty">
        النقشة هي شكل الخيوط داخل القماش، مثل خيوط البشت أو خلية النحل، وليست نوع القماش الذي اخترته.
        إذا كان لقماشك نقشة معروفة نحددها لك تلقائياً، ويمكنك تركها فارغة ليؤكدها فريقنا معك.
      </p>
      <div role="radiogroup" aria-label="نقشة النسيج" aria-describedby="pattern-help" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {PATTERNS.map((o) => (
          <Tile
            key={o.id}
            selected={st.pattern === o.id}
            onSelect={() => set({ pattern: st.pattern === o.id ? "" : o.id })}
            label={o.label}
            className={cn("overflow-hidden", o.image ? "flex-col p-0" : "min-h-14 items-center px-4 py-3")}
          >
            {o.image && (
              <span className="relative block aspect-[4/3] w-full bg-silver-light">
                <Image src={o.image} alt="" fill sizes="(max-width: 640px) 50vw, 33vw" className="object-cover" />
              </span>
            )}
            <span className={cn(o.image ? "px-3 py-2" : "pe-7")}>
              <span className="block font-medium text-navy">{o.label}</span>
              {o.popular && <span className="mt-1 inline-block rounded-full bg-navy px-2 py-0.5 text-[11px] font-semibold text-sky">الأكثر طلباً</span>}
            </span>
          </Tile>
        ))}
      </div>
    </details>
  )
}

export function CollarSection({ st, set, showErrors }: SectionProps) {
  return (
    <>
      <SubHeading>نوع التفصيل</SubHeading>
      <TextOptionGrid options={THOBE_STYLES} value={st.style} onChange={(v) => set({ style: v })} label="نوع التفصيل" />
      <SubHeading>نوع الياقة</SubHeading>
      <ImageOptionGrid options={COLLARS} value={st.collar} onChange={(v) => set({ collar: v })} label="نوع الياقة" />
      <ErrorText show={showErrors} text={sectionError("collar", st)} />
    </>
  )
}

export function SleeveSection({ st, set, showErrors }: SectionProps) {
  return (
    <>
      <ImageOptionGrid options={SLEEVES} value={st.sleeve} onChange={(v) => set({ sleeve: v })} label="تصميم الأكمام" cols="grid-cols-2" />
      <ErrorText show={showErrors} text={sectionError("sleeve", st)} />
    </>
  )
}

export function ButtonsSection({ st, set, showErrors }: SectionProps) {
  return (
    <>
      <ImageOptionGrid options={BUTTONS} value={st.buttons} onChange={(v) => set({ buttons: v })} label="نوع الأزرار" cols="grid-cols-2 sm:grid-cols-3" />
      <ErrorText show={showErrors} text={sectionError("buttons", st)} />
    </>
  )
}

export function QuantityStepper({ st, set }: SectionProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-ivory p-3">
      <span className="font-semibold text-navy" id="qty-label">
        الكمية
      </span>
      <div className="flex items-center gap-2" role="group" aria-labelledby="qty-label">
        <button type="button" className="btn btn-outline-dark size-12 px-0" onClick={() => set({ quantity: Math.max(1, st.quantity - 1) })} disabled={st.quantity <= 1} aria-label="إنقاص الكمية">
          <Minus className="size-5" aria-hidden="true" />
        </button>
        <output className="num w-10 text-center text-xl font-semibold text-navy" aria-live="polite" data-testid="qty">
          {st.quantity}
        </output>
        <button type="button" className="btn btn-outline-dark size-12 px-0" onClick={() => set({ quantity: Math.min(20, st.quantity + 1) })} disabled={st.quantity >= 20} aria-label="زيادة الكمية">
          <Plus className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export function PocketSection(props: SectionProps) {
  const { st, set, showErrors } = props
  return (
    <>
      <SubHeading>نوع الجيب</SubHeading>
      <ImageOptionGrid options={POCKETS} value={st.pocket} onChange={(v) => set({ pocket: v })} label="نوع الجيب" cols="grid-cols-2 sm:grid-cols-4" />
      <SubHeading>تفاصيل إضافية (اختياري)</SubHeading>
      <textarea
        className="field-input min-h-20 py-3"
        maxLength={300}
        value={st.extrasNote}
        onChange={(e) => set({ extrasNote: e.target.value })}
        placeholder="مثال: جيب جوال داخلي، تطريز الاسم…"
        aria-label="تفاصيل إضافية"
      />
      <div className="mt-6">
        <QuantityStepper {...props} />
      </div>
      <ErrorText show={showErrors} text={sectionError("pocket", st)} />
    </>
  )
}

type MeasureProps = SectionProps & { saved: MeasurementProfile | null }

const NEW_MODES: { id: NewMode; label: string; hint: string }[] = [
  { id: "enter", label: "سأدخل مقاساتي الآن", hint: "بالإنش (هنش)" },
  { id: "whatsapp", label: "سأرسلها عبر واتساب", hint: "مناسب لمن هم خارج المكلا" },
  { id: "visit", label: "سأزور المحل للقياس", hint: "المكلا – الشرج" },
]

export function MeasureSection({ st, set, showErrors, saved }: MeasureProps) {
  const [verifyPhone, setVerifyPhone] = useState("")
  const [verifyError, setVerifyError] = useState("")
  const [showSaved, setShowSaved] = useState(false)
  const hasDeviceProfile = !!saved

  const verify = () => {
    if (!validatePhone(verifyPhone).ok) return setVerifyError("اكتب رقم جوال صحيح")
    if (saved && samePhone(verifyPhone, saved.phone)) {
      setVerifyError("")
      set({ deviceVerified: true, measurements: saved.measurements })
    } else {
      setVerifyError("الرقم لا يطابق المقاسات المحفوظة على هذا الجهاز. يمكنك اختيار «محفوظة لدى المحل» ليراجعها فريقنا.")
    }
  }

  return (
    <>
      <div role="radiogroup" aria-label="نوع العميل" className="grid grid-cols-2 gap-3">
        <Tile selected={st.customerType === "new"} onSelect={() => set({ customerType: "new" })} className="flex-col items-center gap-2 p-4 text-center">
          <UserPlus className="size-7 text-navy-soft" aria-hidden="true" />
          <span className="font-semibold text-navy">عميل جديد</span>
          <span className="text-xs text-muted-foreground">أول طلب لدينا</span>
        </Tile>
        <Tile selected={st.customerType === "returning"} onSelect={() => set({ customerType: "returning" })} className="flex-col items-center gap-2 p-4 text-center">
          <UserRoundCheck className="size-7 text-navy-soft" aria-hidden="true" />
          <span className="font-semibold text-navy">عميل سابق</span>
          <span className="text-xs text-muted-foreground">مقاساتي محفوظة</span>
        </Tile>
      </div>

      {st.customerType === "new" && (
        <>
          <SubHeading>كيف تزوّدنا بالمقاسات؟</SubHeading>
          <div role="radiogroup" aria-label="طريقة المقاسات" className="grid gap-3 sm:grid-cols-3">
            {NEW_MODES.map((m) => (
              <Tile key={m.id} selected={st.newMode === m.id} onSelect={() => set({ newMode: m.id })} className="min-h-16 items-center px-4 py-3">
                <span className="pe-7">
                  <span className="block font-medium text-navy">{m.label}</span>
                  <span className="block text-xs text-muted-foreground">{m.hint}</span>
                </span>
              </Tile>
            ))}
          </div>
          {st.newMode === "enter" && (
            <>
              <MeasurementFields value={st.measurements} onChange={(m) => set({ measurements: m })} showErrors={showErrors} context={st} />
              <Link href="/measurements#guide" target="_blank" className="mt-3 inline-block text-sm font-semibold text-navy-soft underline-offset-4 hover:underline">
                دليل أخذ المقاسات
              </Link>
            </>
          )}
        </>
      )}

      {st.customerType === "returning" && (
        <>
          <SubHeading>أين مقاساتك محفوظة؟</SubHeading>
          <div role="radiogroup" aria-label="مكان المقاسات المحفوظة" className="grid gap-3 sm:grid-cols-2">
            <Tile selected={st.returningMode === "shop"} onSelect={() => set({ returningMode: "shop" })} className="min-h-16 items-center gap-3 px-4 py-3">
              <Store className="size-6 shrink-0 text-navy-soft" aria-hidden="true" />
              <span className="pe-7">
                <span className="block font-medium text-navy">محفوظة لدى المحل</span>
                <span className="block text-xs text-muted-foreground">يراجعها فريقنا برقم جوالك</span>
              </span>
            </Tile>
            {hasDeviceProfile && (
              <Tile selected={st.returningMode === "device"} onSelect={() => set({ returningMode: "device" })} className="min-h-16 items-center gap-3 px-4 py-3">
                <ShieldCheck className="size-6 shrink-0 text-navy-soft" aria-hidden="true" />
                <span className="pe-7">
                  <span className="block font-medium text-navy">محفوظة على هذا الجهاز</span>
                  <span className="block text-xs text-muted-foreground">تتطلب التحقق برقم الجوال</span>
                </span>
              </Tile>
            )}
          </div>

          {st.returningMode === "shop" && (
            <label className="mt-5 block">
              <span className="field-label">
                رقم الجوال المسجّل لدينا <span className="text-destructive">*</span>
              </span>
              <input
                className={cn("field-input", showErrors && !validatePhone(st.registeredPhone).ok && "border-destructive")}
                type="tel"
                inputMode="tel"
                dir="ltr"
                autoComplete="tel"
                value={st.registeredPhone}
                onChange={(e) => set({ registeredPhone: e.target.value })}
                placeholder="7XX XXX XXX"
              />
              <span className="mt-1.5 block text-xs text-muted-foreground">
                لا يتم عرض مقاساتك هنا. سيراجع فريقنا المقاسات المحفوظة لديه بهذا الرقم ويؤكدها معك عبر واتساب.
              </span>
            </label>
          )}

          {st.returningMode === "device" && saved && (
            <div className="mt-5">
              {st.deviceVerified ? (
                <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900" role="status">
                  <p className="font-semibold">تم التحقق ✓ سيتم إرفاق مقاساتك المحفوظة بالطلب.</p>
                  <button type="button" className="mt-2 font-semibold underline underline-offset-4" onClick={() => setShowSaved((v) => !v)}>
                    {showSaved ? "إخفاء المقاسات" : "عرض المقاسات للمراجعة"}
                  </button>
                  {showSaved && <MeasurementFields diagram={false} value={st.measurements} onChange={(m) => set({ measurements: m })} />}
                </div>
              ) : (
                <>
                  <span className="field-label">أدخل رقم جوالك للتحقق</span>
                  <div className="flex gap-2">
                    <input
                      className="field-input"
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      value={verifyPhone}
                      onChange={(e) => setVerifyPhone(e.target.value)}
                      placeholder="7XX XXX XXX"
                      aria-label="رقم الجوال للتحقق"
                    />
                    <button type="button" onClick={verify} className="btn btn-navy shrink-0 px-5">
                      تحقق
                    </button>
                  </div>
                  {verifyError && (
                    <p className="mt-2 text-sm font-semibold text-destructive" role="alert">
                      {verifyError}
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </>
      )}

      <ErrorText show={showErrors} text={sectionError("measure", st)} />
    </>
  )
}
