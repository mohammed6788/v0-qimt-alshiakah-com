"use client"

import { useEffect, useId, useState } from "react"
import { Download, Share2 } from "lucide-react"
import { trackEvent } from "@/lib/analytics"
import { BRAND, LOGOS, PRICE_LABEL, SITE_URL } from "@/lib/constants"
import { thobeMarkup, thobeSvgFile, type ThobeLook } from "@/lib/thobe-drawing"

const VIEWS = { full: "20 30 280 446", chest: "104 40 122 176", cuff: "26 204 62 80" }

/** Live drawing of the thobe being designed. */
export function ThobePreview({ look, view = "full", className }: { look: ThobeLook; view?: keyof typeof VIEWS; className?: string }) {
  const uid = "t" + useId().replace(/[^a-zA-Z0-9]/g, "")
  return (
    <svg viewBox={VIEWS[view]} className={className} role="img" aria-label="رسم توضيحي لثوبك حسب اختياراتك" dangerouslySetInnerHTML={{ __html: thobeMarkup(look, uid) }} />
  )
}

// ── Shareable card ───────────────────────────────────────────
export type CardInfo = { title: string; details: string[]; price: string; priceSar: string }

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new window.Image()
    i.onload = () => resolve(i)
    i.onerror = reject
    i.src = src
  })

async function drawCard(look: ThobeLook, info: CardInfo): Promise<Blob | null> {
  const W = 1080
  const H = 1350
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext("2d")
  if (!g) return null
  const family = getComputedStyle(document.body).fontFamily
  await Promise.all([document.fonts.load(`700 48px ${family}`, "ثوبي"), document.fonts.load(`400 34px ${family}`, "ثوبي")]).catch(() => undefined)
  const [thobe, logo] = await Promise.all([
    loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(thobeSvgFile(look))}`),
    loadImage(LOGOS.default).catch(() => null),
  ])

  const bg = g.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, "#011d45")
  bg.addColorStop(1, "#00122e")
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)

  g.direction = "rtl"
  g.textBaseline = "middle"
  const text = (t: string, x: number, y: number, size: number, weight: number, color: string, align: CanvasTextAlign, max: number) => {
    g.fillStyle = color
    g.textAlign = align
    // Shrink long text instead of letting it run off the card.
    let px = size
    do g.font = `${weight} ${px}px ${family}`
    while (g.measureText(t).width > max && --px > 18)
    g.fillText(t, x, y)
  }

  if (logo) g.drawImage(logo, W - 60 - 120, 50, 120, 120)
  text(BRAND.name, W - 205, 90, 48, 700, "#ffffff", "right", 600)
  text(BRAND.shortSlogan, W - 205, 143, 30, 400, "#c3c9d3", "right", 600)

  g.fillStyle = "#e9eff6"
  g.beginPath()
  g.roundRect(60, 210, 500, 850, 40)
  g.fill()
  g.drawImage(thobe, 62, 262, 496, 744)

  text("ثوبي من تصميمي", W - 60, 270, 34, 600, "#3db5e6", "right", 420)
  text(info.title, W - 60, 335, 52, 700, "#ffffff", "right", 420)
  info.details.forEach((d, i) => text(d, W - 60, 430 + i * 78, 34, 400, "#e4e8ee", "right", 420))

  if (info.price) {
    text(info.price, W / 2, 1125, 64, 700, "#ffffff", "center", 960)
    text([info.priceSar, PRICE_LABEL].filter(Boolean).join(" · "), W / 2, 1195, 32, 400, "#c3c9d3", "center", 960)
  }
  text(`صمّم ثوبك على ${new URL(SITE_URL).host}`, W / 2, 1285, 34, 600, "#3db5e6", "center", 960)
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"))
}

/** Picture of the finished design to keep or send. Holds no name, phone or measurements. */
export function ThobeCard({ look, info }: { look: ThobeLook; info: CardInfo }) {
  const [card, setCard] = useState<{ file: File; url: string } | null>(null)
  const key = JSON.stringify([look, info])

  // Prepared ahead of the tap: iPhones only allow sharing directly inside it.
  useEffect(() => {
    let url = ""
    let stale = false
    const [l, i] = JSON.parse(key) as [ThobeLook, CardInfo]
    drawCard(l, i)
      .then((blob) => {
        if (!blob || stale) return
        url = URL.createObjectURL(blob)
        setCard({ file: new File([blob], "qimt-alshiakah-thobe.png", { type: "image/png" }), url })
      })
      .catch(() => setCard(null))
    return () => {
      stale = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [key])

  if (!card) return null
  const canShare = typeof navigator.canShare === "function" && navigator.canShare({ files: [card.file] })
  const share = () => {
    trackEvent("thobe_card_share", { placement: "design_review" })
    navigator.share({ files: [card.file] }).catch(() => undefined)
  }
  return (
    <div className="rounded-3xl bg-ivory p-4 text-center" data-testid="thobe-card">
      <h3 className="type-title text-navy">بطاقة ثوبك</h3>
      <p className="text-sm text-muted-foreground">احتفظ بها أو أرسلها لمن تحب رأيه. لا تحتوي اسمك ولا رقمك ولا مقاساتك.</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- generated in the browser */}
      <img src={card.url} alt="بطاقة ثوبك بالقماش والتفاصيل والسعر" width={1080} height={1350} className="mx-auto mt-3 h-auto w-full max-w-72 rounded-2xl" />
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {canShare && (
          <button type="button" onClick={share} className="btn btn-navy px-5">
            <Share2 className="size-5" aria-hidden="true" />
            شارك البطاقة
          </button>
        )}
        <a href={card.url} download={card.file.name} onClick={() => trackEvent("thobe_card_download", { placement: "design_review" })} className="btn btn-outline-dark px-5" data-testid="card-download">
          <Download className="size-5" aria-hidden="true" />
          احفظ الصورة
        </a>
      </div>
    </div>
  )
}
