"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Lock, Pencil, RotateCcw, Save, Scissors, ShieldCheck, Trash2 } from "lucide-react"
import { MeasurementFields } from "@/components/design/measurement-fields"
import { WhatsAppIcon } from "@/components/site/brand-icons"
import { CONTACT, PRODUCTS, whatsappHref } from "@/lib/constants"
import { navigateTo, openPendingWindow } from "@/lib/order-number"
import { EVENTS, trackEvent, trackWhatsAppClick, trackWhatsAppOrderStart } from "@/lib/analytics"
import { useOrderSubmission } from "@/lib/order-submission"
import {
  MEASUREMENT_FIELDS,
  MEASUREMENT_UNIT,
  buildOrderMessage,
  clearProfile,
  hasMeasurements,
  loadProfile,
  measurementError,
  samePhone,
  saveProfile,
  validatePhone,
  type MeasurementProfile,
  type Measurements,
} from "@/lib/tailoring"
import { quoteThobe } from "@/lib/pricing"
import { cn } from "@/lib/utils"

type Draft = { name: string; phone: string; city: string; notes: string; measurements: Measurements; consent: boolean }

const emptyDraft: Draft = { name: "", phone: "", city: "المكلا", notes: "", measurements: {}, consent: false }

export function MeasurementsManager() {
  const [ready, setReady] = useState(false)
  const [profile, setProfile] = useState<MeasurementProfile | null>(null)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState("")
  const [reorderFabric, setReorderFabric] = useState("")
  const [reorderQty, setReorderQty] = useState(1)
  // Saved measurements stay hidden until the phone number is confirmed.
  const [unlocked, setUnlocked] = useState(false)
  const [verifyPhone, setVerifyPhone] = useState("")
  const [verifyError, setVerifyError] = useState("")

  useEffect(() => {
    const p = loadProfile()
    setProfile(p)
    setEditing(!p)
    setReady(true)
  }, [])

  const validate = (requireConsent: boolean) => {
    const e: Record<string, string> = {}
    if (draft.name.trim().length < 2) e.name = "يرجى كتابة الاسم"
    if (!validatePhone(draft.phone).ok) e.phone = "اكتب رقم جوال صحيح، مثل 7XXXXXXXX أو رقم دولي يبدأ بـ +"
    if (!hasMeasurements(draft.measurements)) e.measurements = "أدخل مقاساً واحداً على الأقل"
    else if (MEASUREMENT_FIELDS.some((f) => measurementError(f.key, draft.measurements[f.key], false)))
      e.measurements = "بعض المقاسات غير منطقية، راجع الحقول المظللة"
    if (requireConsent && !draft.consent) e.consent = "يلزم موافقتك لحفظ البيانات على هذا الجهاز"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const toProfile = (): MeasurementProfile => ({
    name: draft.name.trim(),
    phone: draft.phone.trim(),
    city: draft.city.trim(),
    notes: draft.notes.trim(),
    measurements: draft.measurements,
    savedAt: new Date().toISOString(),
  })

  const onSave = () => {
    if (!validate(true)) return
    const p = toProfile()
    if (saveProfile(p)) {
      setProfile(p)
      setEditing(false)
      setUnlocked(true)
      setStatus("تم حفظ مقاساتك على هذا الجهاز. عند إعادة الطلب يراجعها موظفنا ويؤكدها معك قبل التفصيل.")
      trackEvent(EVENTS.measurementsSaved, { placement: "measurements_page" })
    } else {
      setStatus("تعذّر الحفظ على هذا المتصفح (قد يكون في وضع التصفح الخاص). أرسل مقاساتك لنا عبر واتساب لنحتفظ بها.")
    }
  }

  const sendToShopHref = whatsappHref(
    buildOrderMessage({
      kind: "measurements",
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      city: draft.city.trim(),
      measurements: draft.measurements,
      notes: draft.notes || "أرجو حفظ مقاساتي لديكم للطلبات القادمة.",
    }),
  )

  const onSendToShop = (e: React.MouseEvent) => {
    // The link's href stays a plain wa.me address so the customer's name, phone and
    // measurements never appear in a link URL that analytics could record.
    e.preventDefault()
    if (!validate(false)) return
    navigateTo(openPendingWindow(), sendToShopHref)
    if (draft.consent) {
      const p = toProfile()
      if (saveProfile(p)) setProfile(p)
    }
    trackWhatsAppClick("whatsapp_measurement", "measurements_send_to_shop")
    trackEvent(EVENTS.measurementsSent, { placement: "measurements_page" })
  }

  const startEdit = () => {
    if (profile) {
      setDraft({
        name: profile.name,
        phone: profile.phone,
        city: profile.city,
        notes: profile.notes ?? "",
        measurements: profile.measurements,
        consent: true,
      })
    }
    setErrors({})
    setStatus("")
    setEditing(true)
  }

  const onDelete = () => {
    if (!window.confirm("هل تريد حذف مقاساتك المحفوظة من هذا الجهاز؟")) return
    clearProfile()
    setProfile(null)
    setDraft(emptyDraft)
    setEditing(true)
    setStatus("تم حذف بياناتك من هذا الجهاز.")
    trackEvent(EVENTS.measurementsCleared)
  }

  const reorderFabricProduct = PRODUCTS.find((p) => p.slug === reorderFabric)
  const reorderQuote = quoteThobe({ fabric: reorderFabric, length: profile?.measurements.length })
  const reorderMessage = (number?: string, orderedAt?: Date) =>
    profile
      ? buildOrderMessage({
          kind: "reorder",
          orderNumber: number,
          orderedAt,
          name: profile.name,
          phone: profile.phone,
          city: profile.city,
          fabric: reorderFabricProduct
            ? { ...reorderFabricProduct, catalog: true }
            : { title: "نفس القماش السابق" },
          quote: reorderQuote,
          quantity: reorderQty,
          measurementStatus: "مقاساتي المحفوظة على جهازي (مرفقة أدناه) – أرجو مراجعتها قبل التفصيل",
          measurements: profile.measurements,
          notes: profile.notes,
        })
      : ""

  // One re-order = one random id; changing the fabric or quantity starts a new order.
  const reorder = useOrderSubmission(profile ? JSON.stringify([profile.phone, profile.savedAt, reorderFabric, reorderQty]) : "")
  const { sending, orderNumber } = reorder

  const verify = () => {
    if (!profile) return
    if (!validatePhone(verifyPhone).ok) return setVerifyError("اكتب رقم جوال صحيح")
    if (samePhone(verifyPhone, profile.phone)) {
      setUnlocked(true)
      setVerifyError("")
    } else {
      setVerifyError("الرقم لا يطابق المقاسات المحفوظة على هذا الجهاز.")
    }
  }

  const onReorder = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!profile) return
    const unit = reorderQuote?.unit
    await reorder.send({
      buildUrl: (number, orderedAt) => whatsappHref(reorderMessage(number, orderedAt)),
      // Once per re-order, only when WhatsApp actually opened (a lead, not a sale).
      onFirstOpen: (orderId, number) =>
        trackWhatsAppOrderStart(orderId, "whatsapp_reorder", "measurements_reorder", {
          flow: "reorder",
          fabric: reorderFabric || "same",
          quantity: reorderQty,
          customer_type: "returning",
          orderRef: number,
          estimatedValue: unit !== undefined ? unit * reorderQty : undefined,
        }),
    })
  }

  if (!ready) return <div className="card-surface h-72 animate-pulse" aria-hidden="true" />

  return (
    <div className="space-y-6">
      {status && (
        <p className="rounded-xl bg-sky-soft p-4 text-sm font-semibold text-navy" role="status">
          {status}
        </p>
      )}

      {profile && !editing && !unlocked && (
        <div className="card-surface p-5 sm:p-7" data-testid="measurements-locked">
          <div className="flex items-start gap-3">
            <Lock className="mt-1 size-6 shrink-0 text-navy-soft" aria-hidden="true" />
            <div>
              <h3 className="type-h3 text-navy">توجد مقاسات محفوظة على هذا الجهاز</h3>
              <p className="mt-1 text-sm text-muted-foreground">لحماية بياناتك، أدخل رقم الجوال الذي حفظت به المقاسات لعرضها أو إعادة الطلب بها.</p>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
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
          <button type="button" onClick={onDelete} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-destructive hover:underline">
            <Trash2 className="size-4" aria-hidden="true" /> حذف البيانات المحفوظة من هذا الجهاز
          </button>
        </div>
      )}

      {profile && !editing && unlocked && (
        <div className="card-surface overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-navy p-5 text-white">
            <div className="flex items-center gap-3">
              <ShieldCheck className="size-7 text-sky" aria-hidden="true" />
              <div>
                <p className="type-h3">مقاسات {profile.name}</p>
                <p className="text-sm text-silver">محفوظة على هذا الجهاز · {new Date(profile.savedAt).toLocaleDateString("ar-EG")}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={startEdit} className="btn btn-outline-light min-h-10 px-3 text-sm">
                <Pencil className="size-4" aria-hidden="true" /> تعديل
              </button>
              <button type="button" onClick={onDelete} className="btn min-h-10 border border-white/20 px-3 text-sm text-white hover:bg-red-600">
                <Trash2 className="size-4" aria-hidden="true" /> حذف
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-px bg-navy/10 sm:grid-cols-4">
            {MEASUREMENT_FIELDS.map((f) => (
              <div key={f.key} className="bg-white p-4">
                <dt className="text-xs text-muted-foreground">{f.label}</dt>
                <dd className="num mt-1 text-lg font-semibold text-navy">
                  {profile.measurements[f.key] ? `${profile.measurements[f.key]} ${MEASUREMENT_UNIT}` : "—"}
                </dd>
              </div>
            ))}
          </dl>

          <div className="space-y-4 p-5">
            <h3 className="type-h3 text-navy">أعد طلب ثوبك بنفس المقاسات</h3>
            <p className="-mt-2 text-sm text-muted-foreground">يراجع موظفنا مقاساتك المحفوظة ويؤكدها معك قبل البدء في التفصيل.</p>
            <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
              <label className="block">
                <span className="field-label">القماش</span>
                <select className="field-input" value={reorderFabric} onChange={(e) => setReorderFabric(e.target.value)}>
                  <option value="">نفس القماش السابق</option>
                  {PRODUCTS.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="field-label">الكمية</span>
                <select className="field-input" value={reorderQty} onChange={(e) => setReorderQty(Number(e.target.value))}>
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <a
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onReorder}
                aria-busy={sending}
                data-testid="reorder-send"
                className="btn bg-[#25D366] text-white hover:bg-[#1ebe5a]"
              >
                <RotateCcw className="size-5" aria-hidden="true" />
                {sending ? "جارٍ تجهيز الطلب…" : "أرسل طلب إعادة التفصيل"}
              </a>
              <Link href="/design" className="btn btn-outline-dark">
                <Scissors className="size-5" aria-hidden="true" />
                صمم ثوباً جديداً بمقاساتي
              </Link>
            </div>
            {reorder.sent && (
              <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800" role="status" data-testid="reorder-number">
                <p className="font-semibold">
                  {orderNumber ? (
                    <>
                      رقم طلبك: <span className="num" dir="ltr">{orderNumber}</span>
                    </>
                  ) : (
                    "تم تجهيز رسالة طلبك. سيزوّدك فريقنا برقم الطلب عند تأكيده."
                  )}
                </p>
                <button type="button" onClick={reorder.startNewOrder} className="mt-1 font-semibold text-emerald-900 underline underline-offset-4">
                  طلب آخر بنفس التفاصيل
                </button>
              </div>
            )}
            {reorder.cancelled && (
              <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900" role="alert">
                لم يُفتح واتساب، ولم يُرسل طلبك بعد. اضغط زر الإرسال مرة أخرى.
              </p>
            )}
          </div>
        </div>
      )}

      {editing && (
        <div className="card-surface p-5 sm:p-7">
          <h3 className="type-h3 text-navy">{profile ? "تعديل مقاساتك" : "سجّل مقاساتك"}</h3>
          <p className="mt-1 text-sm text-muted-foreground">القياسات بالإنش (هنش). اكتب ما تعرفه منها، ونستكمل الباقي معك.</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <TextField label="الاسم" error={errors.name}>
              <input className="field-input" autoComplete="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </TextField>
            <TextField label="رقم التواصل" error={errors.phone}>
              <input className="field-input" type="tel" inputMode="tel" dir="ltr" autoComplete="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
            </TextField>
            <TextField label="المدينة">
              <input className="field-input" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} />
            </TextField>
          </div>

          <MeasurementFields value={draft.measurements} onChange={(m) => setDraft({ ...draft, measurements: m })} showErrors={!!errors.measurements} enforceRequired={false} />
          {errors.measurements && <p className="mt-2 text-sm font-semibold text-destructive" role="alert">{errors.measurements}</p>}

          <label className="mt-5 block">
            <span className="field-label">ملاحظات على المقاس (اختياري)</span>
            <textarea
              className="field-input min-h-20 py-3"
              maxLength={300}
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              placeholder="مثال: أفضّل الثوب واسعاً قليلاً عند الصدر"
            />
          </label>

          <label className={cn("mt-5 flex items-start gap-3 rounded-xl p-4 text-sm text-navy", errors.consent ? "bg-red-50" : "bg-sky-soft")}>
            <input type="checkbox" className="mt-0.5 size-5 accent-[#011d45]" checked={draft.consent} onChange={(e) => setDraft({ ...draft, consent: e.target.checked })} />
            <span>
              أوافق على حفظ اسمي ورقمي ومقاساتي <strong>على هذا الجهاز فقط</strong> لاستخدامها في الطلبات القادمة، ويمكنني حذفها في أي وقت.
              {errors.consent && <span className="mt-1 block font-semibold text-destructive">{errors.consent}</span>}
            </span>
          </label>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={onSave} className="btn btn-navy">
              <Save className="size-5" aria-hidden="true" />
              احفظ على جهازي
            </button>
            <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" onClick={onSendToShop} className="btn bg-[#25D366] text-white hover:bg-[#1ebe5a]">
              <WhatsAppIcon />
              أرسل مقاساتي للمحل للحفظ
            </a>
          </div>
          {profile && (
            <button type="button" onClick={() => setEditing(false)} className="mt-4 text-sm font-semibold text-navy-soft hover:underline">
              إلغاء التعديل
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function TextField({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm font-semibold text-destructive" role="alert">{error}</span>}
    </label>
  )
}
