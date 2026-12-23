// Thobe design options, measurement fields, and the unified WhatsApp
// order-message builder shared by every ordering flow on the site.

import { BRAND, SHOW_PRICES, formatPrice, type Product } from "@/lib/constants"
import { formatOrderDate } from "@/lib/order-number"
import { LARGE_LENGTH, LARGE_SURCHARGE, depositOf, quoteSar, quoteText, type Audience, type Quote } from "@/lib/pricing"

export type Option = { id: string; label: string; hint?: string; image?: string }

const img = (name: string) => `/design-options/${name}.webp`

// Tailoring styles approved by the shop.
export const THOBE_STYLES: Option[] = [
  { id: "saudi", label: "تفصيل سعودي" },
  { id: "qatari", label: "تفصيل قطري" },
  { id: "kuwaiti", label: "تفصيل كويتي" },
  { id: "emirati", label: "تفصيل إماراتي" },
  // Added 4 Dec 2026 at the owner's request.
  { id: "yemeni", label: "تفصيل يمني" },
]

// Colors approved by the shop. Availability per fabric is confirmed on order.
export const FABRIC_COLORS: (Option & { swatch: string })[] = [
  { id: "white", label: "أبيض", swatch: "#ffffff" },
  { id: "cream", label: "سكري", swatch: "#f1ead8" },
  { id: "beige", label: "بيج", swatch: "#d9c7a7" },
  { id: "desert", label: "صحراوي", swatch: "#c2a477" },
  { id: "grey", label: "رصاصي", swatch: "#8a8f96" },
  { id: "navy", label: "كحلي", swatch: "#1b2a4a" },
  { id: "black", label: "أسود", swatch: "#151515" },
  { id: "other", label: "لون آخر", hint: "اكتبه", swatch: "conic-gradient(#f1ead8,#8a8f96,#1b2a4a,#c2a477,#f1ead8)" },
]

// Fabric patterns approved by the shop.
export const PATTERNS: (Option & { popular?: boolean })[] = [
  { id: "bisht_threads", label: "خيوط البشت", hint: "الأكثر طلباً", popular: true, image: "/fabrics/bisht-threads-real.webp" },
  { id: "honeycomb", label: "خلية النحل", image: "/fabrics/honeycomb/01-white.webp" },
  { id: "honeycomb_striped", label: "خلية مع مقلم", image: "/fabrics/honeycomb-striped/01-white.webp" },
  { id: "striped", label: "مقلم" },
  { id: "lined", label: "مخطط" },
  { id: "plain", label: "سادة / بدون نقشة" },
]

// Approved collar models (shop reference sheet).
export const COLLARS: Option[] = [
  { id: "regular", label: "رقبة عادي", image: img("collar-regular") },
  { id: "chinese", label: "رقبة صيني", image: img("collar-chinese") },
  { id: "formal", label: "قلاب رسمي", image: img("collar-formal") },
  { id: "formal2", label: "قلاب رسمي 2", image: img("collar-formal-2") },
  { id: "french", label: "قلاب فرنسي", image: img("collar-french") },
]

// Approved cuff / sleeve models.
export const SLEEVES: Option[] = [
  { id: "plain", label: "سادة", image: img("cuff-plain") },
  { id: "plain_open", label: "سادة مفتوح", image: img("cuff-plain-open") },
  { id: "cufflink_formal", label: "كبك رسمي", image: img("cuff-formal") },
  { id: "cufflink_french", label: "كبك فرنسي", hint: "يد جبزور", image: img("cuff-french") },
  { id: "half_sleeve", label: "نص كم" },
]

// Approved placket (جبزور) / button models.
export const BUTTONS: Option[] = [
  { id: "square_visible", label: "مربع باين", hint: "أزرار ظاهرة", image: img("placket-square-visible") },
  { id: "triangle_visible", label: "مثلث باين", hint: "أزرار ظاهرة", image: img("placket-triangle-visible") },
  { id: "square_hidden", label: "مربع مخفي", hint: "أزرار مخفية", image: img("placket-square-hidden") },
  { id: "triangle_hidden", label: "مثلث مخفي", hint: "أزرار مخفية", image: img("placket-triangle-hidden") },
  { id: "square_zipper", label: "مربع سحاب", hint: "بسحاب", image: img("placket-square-zipper") },
  { id: "triangle_zipper", label: "مثلث سحاب", hint: "بسحاب", image: img("placket-triangle-zipper") },
]

// Approved chest-pocket models.
export const POCKETS: Option[] = [
  // The shop's most ordered pocket (order records, Sep–Dec 2026); no reference drawing yet.
  { id: "formal", label: "رسمي", hint: "الأكثر طلباً" },
  { id: "square", label: "مربع", image: img("pocket-square") },
  { id: "slanted", label: "مشطوف", image: img("pocket-slanted") },
  { id: "round", label: "دائري", image: img("pocket-round") },
  { id: "hidden", label: "مخفي", image: img("pocket-hidden") },
]

/**
 * The shop's most ordered cut, from 718 adult thobes in its order records (Sep–Dec 2026):
 * Saudi cut, plain collar and sleeve, triangle zipper placket, formal pocket.
 */
export const USUAL_CUT = { style: "saudi", collar: "regular", sleeve: "plain", buttons: "triangle_zipper", pocket: "formal" }

/** Where 9 of 10 of the shop's adult long-sleeve thobes fall (same records), shown as guidance only. */
export const USUAL_MEASUREMENTS: Record<MeasurementKey, [number, number]> = {
  length: [51.5, 60],
  shoulder: [15, 19.5],
  sleeve: [21, 26.5],
  width: [17.5, 27],
  neck: [14, 18.5],
  armhole: [7.5, 11],
  midArm: [6, 9],
  cuff: [5, 9.5],
}

export function optionLabel(opts: Option[], id: string | undefined) {
  return opts.find((o) => o.id === id)?.label ?? ""
}

export type MeasurementKey = "length" | "shoulder" | "sleeve" | "width" | "neck" | "armhole" | "midArm" | "cuff"

/** Measurement unit used by the shop: inches. */
export const MEASUREMENT_UNIT = "إنش"

// The shop's approved measurements, in inches.
export const MEASUREMENT_FIELDS: { key: MeasurementKey; label: string; hint: string }[] = [
  { key: "length", label: "الطول", hint: "من أعلى الكتف حتى الكعب" },
  { key: "shoulder", label: "الكتف", hint: "من طرف الكتف إلى الطرف الآخر" },
  { key: "sleeve", label: "طول اليد", hint: "من الكتف حتى المعصم" },
  { key: "width", label: "العرض", hint: "عرض الثوب عند الصدر" },
  { key: "neck", label: "الرقبة", hint: "محيط قاعدة الرقبة" },
  { key: "armhole", label: "فتح اليد (الإبط)", hint: "اتساع الكم عند الإبط" },
  { key: "midArm", label: "وسط اليد", hint: "اتساع الكم عند منتصف الذراع" },
  { key: "cuff", label: "أسفل اليد (الكبك)", hint: "اتساع فتحة الكم عند المعصم" },
]

export type Measurements = Partial<Record<MeasurementKey, string>>

export type MeasurementProfile = {
  name: string
  phone: string
  city: string
  measurements: Measurements
  notes?: string
  savedAt: string
}

// ── Local measurement storage (this device only) ──────────────
// v2: inches and the approved measurement set.
const STORAGE_KEY = "qs_measurement_profile_v2"

export function loadProfile(): MeasurementProfile | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as MeasurementProfile
    return parsed && typeof parsed === "object" && parsed.measurements ? parsed : null
  } catch {
    return null
  }
}

export function saveProfile(profile: MeasurementProfile): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
    return true
  } catch {
    return false
  }
}

export function clearProfile() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

export function hasMeasurements(m: Measurements | undefined) {
  return !!m && Object.values(m).some((v) => v && v.trim() !== "")
}

// ── Unified WhatsApp message ──────────────────────────────────
export type OrderDetails = {
  kind: "design" | "fabric" | "reorder" | "measurements"
  /** Order number created when the order is sent (see lib/order-number.ts), e.g. QS-261129-K7P4X. */
  orderNumber?: string
  /** When the order was sent; shown in Yemen time. */
  orderedAt?: Date
  name?: string
  phone?: string
  city?: string
  fabric?: { title: string; price?: number; compareAtPrice?: number; currency?: string; catalog?: boolean }
  /** Price worked out by the site for these choices (see lib/pricing.ts). */
  quote?: Quote | null
  audience?: string
  color?: string
  pattern?: string
  style?: string
  collar?: string
  sleeve?: string
  buttons?: string
  pocket?: string
  extras?: string[]
  measurementStatus?: string
  measurements?: Measurements
  quantity?: number
  notes?: string
}

const KIND_TITLE: Record<OrderDetails["kind"], string> = {
  design: "طلب تفصيل ثوب",
  fabric: "طلب قماش وتفصيل",
  reorder: "طلب إعادة تفصيل بالمقاسات المحفوظة",
  measurements: "حفظ مقاسات لدى المحل",
}

export function formatMeasurements(m: Measurements | undefined) {
  if (!m) return []
  return MEASUREMENT_FIELDS.filter((f) => m[f.key] && m[f.key]!.trim() !== "").map(
    (f) => `• ${f.label}: ${m[f.key]!.trim()} ${MEASUREMENT_UNIT}`,
  )
}

/** Price lines for the order message (unit price, original price, total). */
export function pricingLines(o: Pick<OrderDetails, "fabric" | "quantity" | "quote">) {
  if (!SHOW_PRICES || !o.fabric) return []
  if (o.quote) {
    const q = o.quote
    const n = o.quantity && o.quantity > 1 ? o.quantity : 1
    const old = q.compareAt && q.unit && q.compareAt > q.unit ? ` (بدلاً من ${formatPrice(q.compareAt)})` : ""
    const lines = [`سعر الثوب: ${quoteText(q)}${old}`]
    if (q.surcharge && q.kind !== "ask") lines.push(`يشمل ${formatPrice(LARGE_SURCHARGE)} للطول فوق ${LARGE_LENGTH} إنش`)
    if (n > 1 && q.kind !== "ask") lines.push(`الإجمالي لـ${n} ثياب: ${quoteText(q, n)}`)
    if (quoteSar(q, n)) lines.push(`بالريال السعودي: ${quoteSar(q, n)} (تقريبي)`)
    const deposit = depositOf(q, n)
    lines.push(deposit !== undefined ? `العربون (50%): ${formatPrice(deposit)}` : "العربون: 50% من السعر المؤكد")
    lines.push("رسوم التوصيل غير مشمولة")
    return lines
  }
  const { price, compareAtPrice, currency, catalog } = o.fabric
  if (price === undefined) return catalog ? ["السعر: يُحدد عند تأكيد الطلب"] : []
  const qty = o.quantity && o.quantity > 1 ? o.quantity : 1
  const was = compareAtPrice && compareAtPrice > price ? ` (بدلاً من ${formatPrice(compareAtPrice, currency)})` : ""
  const out = [`سعر الثوب: ${formatPrice(price, currency)}${was}`]
  if (qty > 1) out.push(`الإجمالي لـ${qty} ثياب: ${formatPrice(price * qty, currency)}`)
  return out
}

export function buildOrderMessage(o: OrderDetails) {
  const lines: string[] = []
  lines.push(`*${KIND_TITLE[o.kind]} – ${BRAND.name}*`)
  if (o.orderNumber) lines.push(`رقم الطلب: ${o.orderNumber}`)
  if (o.orderedAt) lines.push(`تاريخ الطلب: ${formatOrderDate(o.orderedAt)}`)
  lines.push("")

  const customer: string[] = []
  if (o.name) customer.push(`الاسم: ${o.name}`)
  if (o.phone) customer.push(`رقم التواصل: ${o.phone}`)
  if (o.city) customer.push(`المدينة: ${o.city}`)
  if (customer.length) lines.push("*بيانات العميل*", ...customer, "")

  const thobe: string[] = []
  if (o.fabric) {
    thobe.push(`القماش: ${o.fabric.title}`)
  }
  if (o.audience) thobe.push(`الفئة: ${o.audience}`)
  if (o.color) thobe.push(`اللون المطلوب: ${o.color}`)
  if (o.pattern) thobe.push(`النقشة: ${o.pattern}`)
  if (o.style) thobe.push(`الطراز: ${o.style}`)
  if (o.collar) thobe.push(`الياقة: ${o.collar}`)
  if (o.sleeve) thobe.push(`الأكمام: ${o.sleeve}`)
  if (o.buttons) thobe.push(`الأزرار (الجبزور): ${o.buttons}`)
  if (o.pocket) thobe.push(`الجيب: ${o.pocket}`)
  if (o.extras && o.extras.length) thobe.push(`تفاصيل إضافية: ${o.extras.join("، ")}`)
  if (o.quantity) thobe.push(`الكمية: ${o.quantity} ${o.quantity === 1 ? "ثوب" : "ثياب"}`)
  if (thobe.length) lines.push("*تفاصيل الثوب*", ...thobe, "")

  const priceLines = pricingLines(o)
  if (priceLines.length) lines.push("*السعر (شامل القماش والتفصيل)*", ...priceLines, "")

  const meas = formatMeasurements(o.measurements)
  if (o.measurementStatus || meas.length) {
    lines.push(meas.length ? `*المقاس (بالإنش)*` : "*المقاس*")
    if (o.measurementStatus) lines.push(o.measurementStatus)
    lines.push(...meas, "")
  }

  if (o.notes && o.notes.trim()) lines.push("*ملاحظات*", o.notes.trim(), "")

  lines.push("أرجو تأكيد الطلب والسعر وموعد الاستلام. شكراً.")
  return lines.join("\n")
}

// ── Validation helpers ─────────────────────────────────────────
// All eight are needed before cutting (confirmed by the owner, 23 Dec 2026).
export const REQUIRED_MEASUREMENTS: MeasurementKey[] = ["length", "shoulder", "sleeve", "width", "neck", "armhole", "midArm", "cuff"]

/** A half-sleeve thobe has no mid-arm or cuff to measure. */
export function requiredMeasurements(sleeve?: string) {
  return sleeve === "half_sleeve" ? REQUIRED_MEASUREMENTS.filter((k) => k !== "midArm" && k !== "cuff") : REQUIRED_MEASUREMENTS
}

export type MeasureContext = { audience?: Audience | ""; sleeve?: string }

/** Converts Arabic-Indic / Persian digits to Latin digits. */
export function normalizeDigits(s: string) {
  return s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
}

/**
 * Accepts Yemeni mobiles (7XXXXXXXX, with or without +967/00967) and
 * international numbers written with + or 00 (8–15 digits).
 */
export function validatePhone(raw: string): { ok: boolean; normalized: string } {
  const s = normalizeDigits(raw).trim()
  const intl = /^(\+|00)/.test(s)
  let d = s.replace(/[^\d]/g, "")
  if (d.startsWith("00")) d = d.slice(2)
  if (/^7\d{8}$/.test(d)) return { ok: true, normalized: `+967${d}` }
  if (/^9677\d{8}$/.test(d)) return { ok: true, normalized: `+${d}` }
  if (intl && d.length >= 8 && d.length <= 15 && !d.startsWith("967")) return { ok: true, normalized: `+${d}` }
  return { ok: false, normalized: "" }
}

export function samePhone(a: string, b: string) {
  const x = validatePhone(a)
  const y = validatePhone(b)
  return x.ok && y.ok && x.normalized === y.normalized
}

/**
 * Plausible range (inches) for each measurement of an adult or teen thobe.
 * Wide enough for every real customer, tight enough to catch typos such as
 * a neck of 44 or swapped fields.
 */
export const MEASUREMENT_RANGES: Record<MeasurementKey, [number, number]> = {
  length: [30, 70],
  shoulder: [11, 28],
  sleeve: [14, 34],
  width: [14, 64],
  neck: [11, 24],
  armhole: [6, 30],
  midArm: [5, 24],
  cuff: [4, 18],
}

/** Boys' thobes start much smaller. */
export const BOYS_MEASUREMENT_RANGES: Record<MeasurementKey, [number, number]> = {
  length: [16, 60],
  shoulder: [6, 22],
  sleeve: [5, 28],
  width: [8, 40],
  neck: [7, 20],
  armhole: [4, 24],
  midArm: [3, 20],
  cuff: [2, 16],
}

/**
 * Validates one measurement. Required fields must be filled; optional fields
 * are only checked when the customer typed something.
 */
export function measurementError(key: MeasurementKey, value: string | undefined, required = true, ctx: MeasureContext = {}) {
  if (!value || !value.trim()) return required ? "مطلوب" : ""
  const n = Number(normalizeDigits(value))
  const range = ctx.audience === "boys" ? BOYS_MEASUREMENT_RANGES : MEASUREMENT_RANGES
  // A half sleeve is far shorter than a full one.
  const [min, max] = key === "sleeve" && ctx.sleeve === "half_sleeve" ? [3, 20] : range[key]
  if (!Number.isFinite(n) || n < min || n > max) return `تأكد من القيمة (عادةً بين ${min} و${max} إنش)`
  return ""
}

/** First invalid measurement message, checking required fields and any filled optional ones. */
export function measurementsError(m: Measurements, ctx: MeasureContext = {}) {
  const required = requiredMeasurements(ctx.sleeve)
  for (const f of MEASUREMENT_FIELDS) {
    if (measurementError(f.key, m[f.key], required.includes(f.key), ctx)) return true
  }
  return false
}
