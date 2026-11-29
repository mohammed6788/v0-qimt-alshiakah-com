// Order numbers are created on the customer's device when the order is sent —
// no server or database is involved, so numbering can never be "unavailable".
//
// Format: QS-YYMMDD-XXXXX
//   YYMMDD = the order date in Yemen (Asia/Aden), e.g. 261129 for 29 Nov 2026
//   XXXXX  = 5 random characters from 31 easy-to-read ones (no 0/O, 1/I/L)
// Two orders on the same day share a number with odds of about 1 in 28.6 million;
// even then the date, customer name and phone in the message tell them apart.

export const ORDER_TIMEZONE = "Asia/Aden"
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ" // 31 characters, no look-alikes
export const ORDER_NUMBER_PATTERN = /^QS-\d{6}-[2-9A-HJKMNP-Z]{5}$/

function datePart(d: Date) {
  // en-CA gives YYYY-MM-DD; the time zone makes it the date in Yemen.
  const [y, m, day] = new Intl.DateTimeFormat("en-CA", { timeZone: ORDER_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" })
    .format(d)
    .split("-")
  return `${y.slice(2)}${m}${day}`
}

function randomPart(length = 5) {
  const out: string[] = []
  const bytes = new Uint8Array(length * 2)
  while (out.length < length) {
    crypto.getRandomValues(bytes)
    for (const b of bytes) {
      // Reject the top of the range so every character is equally likely.
      if (b < 248 && out.length < length) out.push(ALPHABET[b % ALPHABET.length])
    }
  }
  return out.join("")
}

/** A new order number such as QS-261129-K7P4X (date of the order in Yemen + random code). */
export function generateOrderNumber(at: Date = new Date()) {
  return `QS-${datePart(at)}-${randomPart()}`
}

/** "السبت 29 نوفمبر 2026 – 3:45 م" (Yemen time, Western digits like the rest of the message). */
export function formatOrderDate(at: Date) {
  const day = new Intl.DateTimeFormat("ar-u-nu-latn", { timeZone: ORDER_TIMEZONE, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(at)
  const time = new Intl.DateTimeFormat("ar-u-nu-latn", { timeZone: ORDER_TIMEZONE, hour: "numeric", minute: "2-digit", hour12: true }).format(at)
  return `${day.replace("،", "")} – ${time}`
}

/**
 * Opens a blank tab synchronously inside the click (so popup blockers and iOS
 * allow it); it is then pointed at the final wa.me link.
 */
export function openPendingWindow(): Window | null {
  try {
    return window.open("", "_blank")
  } catch {
    return null
  }
}

export function navigateTo(win: Window | null, url: string) {
  if (win) {
    // The customer closed the new tab themselves: keep them on the page.
    if (win.closed) return
    try {
      win.opener = null
      win.location.href = url
      return
    } catch {
      /* fall through */
    }
  }
  // Popups blocked: open WhatsApp in the current tab.
  window.location.href = url
}
