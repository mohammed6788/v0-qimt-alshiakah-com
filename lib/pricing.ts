// ─────────────────────────────────────────────────────────────
// PRICE RULES — how the site prices one thobe (fabric + tailoring).
// Confirmed by the owner on 23 Dec 2026. Fabric prices (men, long sleeve)
// live in lib/constants.ts (PRICES); everything else that changes a price is here.
// Where the owner gave only a starting price or a range, the site says exactly that.
// ─────────────────────────────────────────────────────────────

import { formatPrice, getProduct } from "@/lib/constants"

export type Audience = "men" | "boys"

export const AUDIENCES: { id: Audience; label: string }[] = [
  { id: "men", label: "رجالي" },
  { id: "boys", label: "ولادي" },
]

/** Lengths above this (inches) cost extra. */
export const LARGE_LENGTH = 60
export const LARGE_SURCHARGE = 5000

export const DEPOSIT_RATE = 0.5
export const TAILORING_TIME = "من 5 إلى 7 أيام"
export const DELIVERY_NOTE = "نوصل إلى جميع مناطق اليمن وإلى السعودية برسوم رمزية تُضاف إلى السعر."

type Rule = { from: number; to?: number } | "ask"

const BOYS_DEFAULT: Rule = { from: 18000 }
const BOYS: Record<string, Rule> = {
  "bisht-threads": { from: 25000 },
  // No boys' price given for the most expensive fabric.
  "japanese-white": "ask",
}

const HALF_SLEEVE_DEFAULT: Rule = { from: 20000 }
const HALF_SLEEVE: Record<string, Rule> = {
  "semiramis-pure": { from: 25000, to: 30000 },
  "bisht-threads": "ask",
  "japanese-white": "ask",
}

export type Quote = {
  /** exact: final price · from: starting price · range: between unit and max · ask: confirmed by the shop */
  kind: "exact" | "from" | "range" | "ask"
  unit?: number
  max?: number
  /** Included in unit/max when the length is above LARGE_LENGTH. */
  surcharge: number
  compareAt?: number
}

export function quoteThobe(o: { fabric: string; audience?: Audience | ""; sleeve?: string; length?: string }): Quote | null {
  const product = getProduct(o.fabric)
  if (!product) return null
  const surcharge = Number(o.length) > LARGE_LENGTH ? LARGE_SURCHARGE : 0

  const fromRule = (rule: Rule): Quote => {
    if (rule === "ask") return { kind: "ask", surcharge }
    if (rule.to) return { kind: "range", unit: rule.from + surcharge, max: rule.to + surcharge, surcharge }
    return { kind: "from", unit: rule.from + surcharge, surcharge }
  }

  if (o.audience === "boys") return fromRule(BOYS[o.fabric] ?? BOYS_DEFAULT)
  if (o.sleeve === "half_sleeve") return fromRule(HALF_SLEEVE[o.fabric] ?? HALF_SLEEVE_DEFAULT)
  if (product.price === undefined) return { kind: "ask", surcharge }
  return {
    kind: "exact",
    unit: product.price + surcharge,
    surcharge,
    compareAt: product.compareAtPrice !== undefined ? product.compareAtPrice + surcharge : undefined,
  }
}

/** Quote as text, optionally for several thobes. */
export function quoteText(q: Quote, quantity = 1) {
  if (q.kind === "ask" || q.unit === undefined) return "يُحدد عند تأكيد الطلب"
  if (q.kind === "range") return `${(q.unit * quantity).toLocaleString("en-US")} – ${formatPrice(q.max! * quantity)}`
  const price = formatPrice(q.unit * quantity)
  return q.kind === "from" ? `يبدأ من ${price}` : price
}

/**
 * Yemeni rials per Saudi rial, from the owner's own figure (200 SAR = 82,000 YER, 23 Dec 2026).
 * Saudi prices on the site are approximate and follow this one number: update it when the rate moves.
 */
export const YER_PER_SAR = 410

export function sarText(yer: number) {
  return `حوالي ${Math.round(yer / YER_PER_SAR).toLocaleString("en-US")} ر.س`
}

/** Approximate Saudi-rial equivalent of a quote ("" when the price is not known yet). */
export function quoteSar(q: Quote, quantity = 1) {
  if (q.kind === "ask" || q.unit === undefined) return ""
  if (q.kind === "range") return `حوالي ${Math.round((q.unit * quantity) / YER_PER_SAR)} – ${Math.round((q.max! * quantity) / YER_PER_SAR)} ر.س`
  return sarText(q.unit * quantity)
}

/** Deposit for the whole order; only known when the price is final. */
export function depositOf(q: Quote, quantity: number) {
  return q.kind === "exact" && q.unit !== undefined ? q.unit * quantity * DEPOSIT_RATE : undefined
}
