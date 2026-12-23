// Draws the customer's thobe as SVG markup from the chosen options. One source for the
// live preview, the measurement guide and the shareable card, so they always match.
// Shapes follow the shop's approved reference drawings in /public/design-options.
// Only fixed shapes and looked-up colors go into the markup, never customer text.

import { getProduct } from "@/lib/constants"
import { PHOTO_SWATCH } from "@/lib/swatches"
import { FABRIC_COLORS } from "@/lib/tailoring"

export type ThobeLook = {
  fabric?: string
  color?: string
  pattern?: string
  collar?: string
  sleeve?: string
  buttons?: string
  pocket?: string
}

const DEFAULT_COLOR = "#f6f6f3"

/** Tint for the drawing: the fabric photo's own color, else the named color. */
export function thobeColor(fabric = "", color = "") {
  const photo = getProduct(fabric)?.colorOptions?.find((o) => o.id === color)
  const hex = (photo && PHOTO_SWATCH[photo.image]) || FABRIC_COLORS.find((c) => c.id === color)?.swatch
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return DEFAULT_COLOR
  // Studio photos of light fabrics come out slightly grey.
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const lift = luminance(hex) > 0.8 ? 1.08 : 1
  return "#" + rgb.map((v) => Math.min(255, Math.round(v * lift)).toString(16).padStart(2, "0")).join("")
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return 0.299 * r + 0.587 * g + 0.114 * b
}

const mirror = (s: string) => `<g transform="translate(320 0) scale(-1 1)">${s}</g>`

const BODY = "M130 60 L92 78 L104 146 L84 452 Q160 466 236 452 L216 146 L228 78 L190 60 Q160 84 130 60 Z"
const LONG_SLEEVE = "M94 77 L36 262 L66 272 L105 150 Z"
const HALF_SLEEVE = "M94 77 L62 178 L93 188 L105 150 Z"

const FLAPS: Record<string, string> = {
  formal: "M130 56 L160 80 L157 124 L120 92 Z",
  formal2: "M130 56 L160 82 L141 126 L119 80 Z",
  french: "M130 56 L160 82 L136 108 L118 78 Z",
}

function collar(id: string | undefined, f: string, s: string) {
  const back = `<path d="M130 58 Q160 42 190 58 Q160 82 130 58 Z" fill="${s}" fill-opacity=".28"/>`
  const band = `<path d="M130 57 Q124 70 125 78 Q160 104 195 78 Q196 70 190 57 Q160 83 130 57 Z" ${f}/>`
  if (id && FLAPS[id]) {
    const flap = `<path d="${FLAPS[id]}" ${f}/>`
    return back + band + flap + mirror(flap)
  }
  if (id === "chinese") return back + band + `<path d="M156 72 V93 M164 72 V93" stroke="${s}" fill="none"/>`
  return back + band + `<path d="M151 71 V91 M171 69 V89" stroke="${s}" fill="none"/>` + dots([[161, 77], [161, 85]], s)
}

const dots = (at: number[][], s: string, r = 1.8) => at.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${s}"/>`).join("")

function placket(id: string | undefined, f: string, s: string) {
  if (!id) return ""
  const end = id.startsWith("triangle") ? "V198 L160 210 L151 198 Z" : "V206 H151 Z"
  let out = `<path d="M151 92 H169 ${end}" ${f}/><path d="M151 176 H169" stroke="${s}"/>`
  if (id.endsWith("visible")) out += dots([[160, 108], [160, 132], [160, 156]], s, 2.2)
  if (id.endsWith("zipper")) out += `<path d="M160 98 V174" stroke="${s}" stroke-width="2" stroke-dasharray="1.6 1.8"/><rect x="157.6" y="98" width="4.8" height="9" rx="2" fill="${s}"/>`
  return out
}

function pocket(id: string | undefined, f: string, s: string) {
  if (!id) return ""
  if (id === "hidden") return `<rect x="180" y="132" width="32" height="6" rx="1" ${f}/>`
  const shape: Record<string, string> = {
    square: "M180 126 H212 V166 H180 Z",
    slanted: "M180 126 H212 V158 L204 166 H188 L180 158 Z",
    round: "M180 126 H212 V158 Q212 166 204 166 H188 Q180 166 180 158 Z",
  }
  // "Formal" has no reference drawing from the shop: drawn as a plain pocket without a flap line.
  return shape[id] ? `<path d="${shape[id]}" ${f}/><path d="M180 136 H212" stroke="${s}"/>` : `<path d="${shape.square}" ${f}/>`
}

function cuff(id: string | undefined, s: string) {
  if (!id || id === "half_sleeve") return ""
  const line = `<path d="M43 240 L73 250" stroke="${s}" fill="none"/>`
  if (id === "plain") return line
  if (id === "plain_open") return line + `<circle cx="61" cy="262" r="2" fill="${s}"/>`
  const link = `<circle cx="55" cy="257" r="3" fill="#dfe5ec" stroke="${s}"/>`
  if (id === "cufflink_french") return line + `<path d="M59 243 L68 216 L74 218 L66 246" stroke="${s}" fill="none"/>` + link
  return line + `<path d="M62 247 L55 268" stroke="${s}" fill="none"/>` + link
}

const PATTERN_TILE: Record<string, (c: string) => string> = {
  striped: (c) => `width="7" height="7"><path d="M3.5 0V7" stroke="${c}" stroke-width=".9"/>`,
  lined: (c) => `width="11" height="11"><path d="M5.5 0V11" stroke="${c}" stroke-width="1.2"/>`,
  bisht_threads: (c) => `width="5" height="9"><path d="M1.2 0V5M3.7 4V9" stroke="${c}" stroke-width=".8"/>`,
  honeycomb: (c) => `width="8" height="6"><path d="M4 0L8 1.5V4.5L4 6L0 4.5V1.5Z" stroke="${c}" stroke-width=".6" fill="none"/>`,
  honeycomb_striped: (c) => `width="16" height="6"><path d="M4 0L8 1.5V4.5L4 6L0 4.5V1.5ZM12 0L16 1.5V4.5L12 6L8 4.5V1.5Z" stroke="${c}" stroke-width=".5" fill="none"/><path d="M8 0V6" stroke="${c}" stroke-width="1.3"/>`,
}

/** SVG body (no <svg> tag), drawn in a 320 × 480 space. `uid` keeps ids unique on the page. */
export function thobeMarkup(look: ThobeLook, uid: string) {
  const color = thobeColor(look.fabric, look.color)
  const dark = luminance(color) < 0.45
  const s = dark ? "#c9d3e0" : "#33435e"
  const f = `fill="${color}" stroke="${s}" stroke-width="1.3" stroke-linejoin="round"`
  const tile = look.pattern ? PATTERN_TILE[look.pattern] : undefined
  const sleeve = look.sleeve === "half_sleeve" ? HALF_SLEEVE : LONG_SLEEVE
  const over = (d: string) => (tile ? `<path d="${d}" fill="url(#${uid}p)" opacity="${dark ? 0.3 : 0.24}"/>` : "")
  const arm = `<path d="${sleeve}" ${f}/>${over(sleeve)}${cuff(look.sleeve, s)}`
  const folds = `<path d="M118 215 Q112 330 104 446 M202 215 Q208 330 216 446 M142 250 Q138 350 134 456 M178 250 Q182 350 186 456" stroke="${dark ? "#fff" : "#1b2a4a"}" stroke-opacity=".1" fill="none" stroke-width="3"/>`
  return (
    `<defs><linearGradient id="${uid}g" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset=".7" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>` +
    (tile ? `<pattern id="${uid}p" patternUnits="userSpaceOnUse" ${tile(s)}</pattern>` : "") +
    `</defs><ellipse cx="160" cy="464" rx="92" ry="7" fill="#011d45" opacity=".12"/>` +
    arm + mirror(arm) +
    `<path d="${BODY}" ${f}/>${over(BODY)}<path d="${BODY}" fill="url(#${uid}g)"/>` +
    folds + placket(look.buttons, f, s) + pocket(look.pocket, f, s) + collar(look.collar, f, s)
  )
}

/** Standalone SVG file, for drawing on a canvas. */
export function thobeSvgFile(look: ThobeLook, scale = 2) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${320 * scale}" height="${480 * scale}" viewBox="0 0 320 480">${thobeMarkup(look, "c")}</svg>`
}
