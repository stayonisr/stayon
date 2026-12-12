"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  RETAIL_PACKS,
  SHIPPING,
  MAX_PACKS_PER_ORDER,
  BUSINESS,
  WHATSAPP,
  getPack,
  shippingPrice,
  orderTotal,
  formatILS,
  type PackId,
  type ShippingId,
} from "@/lib/store";

const GOLD = "#a09072";

type Status = "idle" | "sending" | "sent" | "error";

export default function OrderClient({ initialPack = "pack6" }: { initialPack?: PackId }) {
  const [packId, setPackId] = useState<PackId>(initialPack);
  const [qty, setQty] = useState(1);
  const pack = getPack(packId) ?? RETAIL_PACKS[0];
  const units = pack.units * qty;
  // כמות USB-C מתוך סך היחידות; היתרה Lightning
  const [usbC, setUsbCRaw] = useState(Math.ceil(pack.units / 2));
  const totalUsbC = Math.min(usbC, units);
  const totalLightning = units - totalUsbC;
  const [shipping, setShipping] = useState<ShippingId>("pickup-point");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    address: "",
    notes: "",
  });
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  // סרגל דביק במובייל — מופיע רק כשכרטיס הסיכום יצא מהמסך
  const summaryRef = useRef<HTMLDivElement>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    const el = summaryRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const subtotal = pack.price * qty;
  const ship = shippingPrice(shipping);
  const total = orderTotal(packId, qty, shipping);
  const needsAddress = shipping !== "self";

  function choosePack(id: PackId) {
    const next = getPack(id);
    if (!next) return;
    setPackId(id);
    setUsbCRaw(Math.ceil((next.units * qty) / 2));
  }

  function changeQty(next: number) {
    const n = Math.max(1, Math.min(MAX_PACKS_PER_ORDER, next));
    setQty(n);
    setUsbCRaw(Math.ceil((pack.units * n) / 2));
  }

  function setUsbC(n: number) {
    setUsbCRaw(Math.max(0, Math.min(units, n)));
  }

  function change(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    setError("");
    setStatus("sending");
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packId,
          qty,
          usbC: totalUsbC,
          shipping,
          customer: form,
        }),
      });
      const data = await res.json().catch(() => ({ ok: false }));
      if (res.ok && data.ok) {
        setStatus("sent");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setStatus("error");
        setError("שליחת ההזמנה נכשלה. נסו שוב, או פנו אלינו ב-WhatsApp.");
      }
    } catch {
      setStatus("error");
      setError("שגיאת רשת. נסו שוב, או פנו אלינו ב-WhatsApp.");
    }
  }

  // ── מסך אישור ──────────────────────────────────────────────────
  if (status === "sent") {
    return (
      <section className="py-20 md:py-28 px-5 section-cream min-h-[70vh] flex items-center">
        <div className="max-w-xl mx-auto text-center">
          <div
            className="w-16 h-16 mx-auto mb-7 flex items-center justify-center"
            style={{ border: `2px solid ${GOLD}`, color: GOLD }}
          >
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-[#0C0A09] font-black mb-4" style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", letterSpacing: "-0.025em" }}>
            ההזמנה התקבלה!
          </h1>
          <p className="text-stone-600 text-lg font-bold leading-relaxed mb-3">
            {form.name}, קיבלנו את ההזמנה שלך על סך <span className="gold-text">{formatILS(total)}</span>.
          </p>
          <p className="text-stone-500 font-semibold leading-relaxed mb-9">
            ניצור איתך קשר בטלפון {form.phone} להשלמת התשלום ותיאום המשלוח — בדרך כלל תוך שעות ספורות.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold inline-flex items-center justify-center px-7 py-4 font-black text-white"
              style={{ borderRadius: 0 }}
            >
              יש לי שאלה — WhatsApp
            </a>
            <Link
              href="/"
              className="btn-outline-gold inline-flex items-center justify-center px-7 py-4 font-black"
              style={{ borderRadius: 0, borderColor: GOLD }}
            >
              חזרה לדף הבית
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // ── טופס ההזמנה ────────────────────────────────────────────────
  return (
    <>
      {/* כותרת */}
      <section className="pt-28 pb-8 md:pb-12 px-5 bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-xs font-black tracking-[0.3em] uppercase mb-4" style={{ color: GOLD }}>Order</p>
          <h1 className="text-[#0C0A09] mb-4" style={{ fontSize: "clamp(2rem, 4.5vw, 3rem)", fontWeight: 900, letterSpacing: "-0.03em" }}>
            הזמנת <span className="gold-text">StayOn</span>
          </h1>
          <p className="text-stone-600 font-bold leading-relaxed max-w-xl mx-auto">
            מטען חירום לכל תיק, רכב ובית. בוחרים מארז, בוחרים USB-C או Lightning —
            והמשלוח לנקודת חלוקה כבר כלול במחיר.
          </p>
        </div>
      </section>

      <form onSubmit={submit}>
        <section className="pb-16 md:pb-24 px-5 section-cream pt-10 md:pt-14">
          <div className="max-w-5xl mx-auto grid lg:grid-cols-[1.5fr_1fr] gap-6 items-start">

            {/* ── עמודת הגדרה ─────────────────────────────────── */}
            <div className="flex flex-col gap-5">

              {/* בחירת מארז */}
              <div className="bg-white p-6 md:p-7" style={{ border: "1px solid rgba(160,144,114,0.2)", borderRadius: 16 }}>
                <h2 className="text-[#0C0A09] font-black text-lg mb-5">בחירת מארז</h2>
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="בחירת מארז">
                  {RETAIL_PACKS.map((p) => {
                    const selected = p.id === packId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => choosePack(p.id)}
                        className="relative text-center p-4 md:p-5 transition-colors"
                        style={{
                          border: selected ? `2px solid ${GOLD}` : "1px solid rgba(160,144,114,0.3)",
                          background: selected ? "rgba(160,144,114,0.06)" : "white",
                          borderRadius: 12,
                        }}
                      >
                        {p.badge && (
                          <span
                            className="absolute -top-2.5 right-1/2 translate-x-1/2 px-2.5 py-0.5 text-[11px] font-black text-white whitespace-nowrap"
                            style={{ background: GOLD }}
                          >
                            {p.badge}
                          </span>
                        )}
                        <Image
                          src="/photos/box-front.png"
                          alt=""
                          width={96}
                          height={96}
                          className="w-14 h-14 md:w-16 md:h-16 object-contain mx-auto mb-2"
                        />
                        <div className="text-[#0C0A09] font-black text-base">{p.label}</div>
                        <div className="text-stone-500 text-xs font-semibold mb-2">{p.tagline}</div>
                        <div className="font-black text-xl gold-text tabular-nums">{formatILS(p.price)}</div>
                        <div className="text-stone-500 text-[11px] font-bold">
                          {formatILS(Math.round(p.price / p.units))} ליחידה · כולל משלוח
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-4 mt-6">
                  <span className="text-[#0C0A09] font-black text-sm">כמה מארזים?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => changeQty(qty - 1)}
                      disabled={qty <= 1}
                      aria-label="הפחת מארז"
                      className="w-10 h-10 flex items-center justify-center font-black text-lg disabled:opacity-30 transition-opacity"
                      style={{ border: `1px solid ${GOLD}`, color: GOLD }}
                    >
                      −
                    </button>
                    <span className="w-12 text-center text-[#0C0A09] font-black text-xl tabular-nums">{qty}</span>
                    <button
                      type="button"
                      onClick={() => changeQty(qty + 1)}
                      disabled={qty >= MAX_PACKS_PER_ORDER}
                      aria-label="הוסף מארז"
                      className="w-10 h-10 flex items-center justify-center font-black text-lg text-white disabled:opacity-30 transition-opacity"
                      style={{ background: GOLD }}
                    >
                      +
                    </button>
                  </div>
                </div>
                {qty >= MAX_PACKS_PER_ORDER && (
                  <p className="mt-4 text-sm font-bold p-3" style={{ background: "rgba(160,144,114,0.08)", color: "#5a4a32" }}>
                    צריכים יותר? מ-30 יחידות יש מחירי עסקים —{" "}
                    <Link href="/wholesale" className="underline">לפרטים</Link>
                  </p>
                )}
              </div>

              {/* בורר חיבורים */}
              <div className="bg-white p-6 md:p-7" style={{ border: "1px solid rgba(160,144,114,0.2)", borderRadius: 16 }}>
                <h2 className="text-[#0C0A09] font-black text-lg mb-1">בחירת חיבורים</h2>
                <p className="text-stone-500 text-sm font-semibold mb-5">
                  אייפון 15 ומעלה ורוב מכשירי אנדרואיד — USB-C. אייפון 14 ומטה — Lightning.
                </p>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <ConnectorCount label="USB-C" value={totalUsbC} onMinus={() => setUsbC(totalUsbC - 1)} onPlus={() => setUsbC(totalUsbC + 1)} canMinus={totalUsbC > 0} canPlus={totalUsbC < units} />
                  <ConnectorCount label="Lightning" value={totalLightning} onMinus={() => setUsbC(totalUsbC + 1)} onPlus={() => setUsbC(totalUsbC - 1)} canMinus={totalLightning > 0} canPlus={totalLightning < units} />
                </div>
                <div className="flex gap-2 text-xs font-black">
                  <button type="button" onClick={() => setUsbC(units)} className="flex-1 py-2" style={{ border: "1px solid rgba(160,144,114,0.3)", color: "#78716c" }}>הכל USB-C</button>
                  <button type="button" onClick={() => setUsbC(Math.ceil(units / 2))} className="flex-1 py-2" style={{ border: "1px solid rgba(160,144,114,0.3)", color: "#78716c" }}>חצי-חצי</button>
                  <button type="button" onClick={() => setUsbC(0)} className="flex-1 py-2" style={{ border: "1px solid rgba(160,144,114,0.3)", color: "#78716c" }}>הכל Lightning</button>
                </div>
              </div>

              {/* משלוח */}
              <div className="bg-white p-6 md:p-7" style={{ border: "1px solid rgba(160,144,114,0.2)", borderRadius: 16 }}>
                <h2 className="text-[#0C0A09] font-black text-lg mb-5">אופן קבלת המשלוח</h2>
                <div className="flex flex-col gap-3">
                  {SHIPPING.map((opt) => {
                    const selected = shipping === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className="flex items-center gap-4 p-4 cursor-pointer transition-colors"
                        style={{
                          border: selected ? `2px solid ${GOLD}` : "1px solid rgba(160,144,114,0.25)",
                          background: selected ? "rgba(160,144,114,0.05)" : "white",
                        }}
                      >
                        <input
                          type="radio"
                          name="shipping"
                          value={opt.id}
                          checked={selected}
                          onChange={() => setShipping(opt.id)}
                          className="w-4 h-4 shrink-0"
                          style={{ accentColor: GOLD }}
                        />
                        <div className="flex-1">
                          <div className="text-[#0C0A09] font-black text-sm">{opt.label}</div>
                          <div className="text-stone-500 text-xs font-semibold mt-0.5">{opt.note} · {opt.eta}</div>
                        </div>
                        <div className="text-sm font-black shrink-0" style={{ color: opt.price === 0 ? GOLD : "#0C0A09" }}>
                          {opt.price === 0 ? (opt.id === "self" ? "חינם" : "כלול") : `+${formatILS(opt.price)}`}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* פרטים */}
              <div className="bg-white p-6 md:p-7" style={{ border: "1px solid rgba(160,144,114,0.2)", borderRadius: 16 }}>
                <h2 className="text-[#0C0A09] font-black text-lg mb-5">פרטים ליצירת קשר ומשלוח</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="שם מלא" name="name" value={form.name} onChange={change} required placeholder="ישראל ישראלי" />
                  <Field label="טלפון" name="phone" type="tel" value={form.phone} onChange={change} required placeholder="050-0000000" />
                  <Field label="אימייל" name="email" type="email" value={form.email} onChange={change} required placeholder="your@email.com" className="sm:col-span-2" />
                  {needsAddress && (
                    <>
                      <Field label="עיר / יישוב" name="city" value={form.city} onChange={change} required placeholder="תל אביב" />
                      <Field
                        label={shipping === "pickup-point" ? "נקודת חלוקה מועדפת" : "כתובת מלאה"}
                        name="address"
                        value={form.address}
                        onChange={change}
                        required
                        placeholder={shipping === "pickup-point" ? "שם הלוקר / החנות" : "רחוב, מספר, דירה"}
                      />
                    </>
                  )}
                  <div className="sm:col-span-2">
                    <label htmlFor="notes" className="block text-sm font-black text-[#0C0A09] mb-2">הערות (לא חובה)</label>
                    <textarea
                      id="notes"
                      name="notes"
                      rows={3}
                      value={form.notes}
                      onChange={change}
                      placeholder="משהו שכדאי שנדע?"
                      className="w-full px-4 py-3 bg-[#FAFAF7] border border-stone-300 text-[#0C0A09] placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors text-base font-semibold resize-none"
                      style={{ borderRadius: 0 }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ── סיכום ────────────────────────────────────────── */}
            <div className="lg:sticky lg:top-24 flex flex-col gap-4">
              <div ref={summaryRef} className="bg-white p-6 md:p-7" style={{ border: `2px solid ${GOLD}`, borderRadius: 16 }}>
                <h2 className="text-[#0C0A09] font-black text-lg mb-5">סיכום הזמנה</h2>

                <div className="flex flex-col gap-3 text-sm font-bold pb-5" style={{ borderBottom: "1px solid rgba(160,144,114,0.2)" }}>
                  <Row label={`${qty} × ${pack.label}`} value={formatILS(subtotal)} />
                  <Row label="סה״כ USB-C" value={`${totalUsbC} יח׳`} muted />
                  <Row label="סה״כ Lightning" value={`${totalLightning} יח׳`} muted />
                  <Row
                    label="משלוח"
                    value={ship === 0 ? (shipping === "self" ? "איסוף עצמי" : "כלול") : formatILS(ship)}
                    gold={ship === 0}
                  />
                </div>

                <div className="flex items-center justify-between pt-5 mb-6">
                  <span className="text-[#0C0A09] font-black text-base">סה״כ לתשלום</span>
                  <span className="font-black text-2xl gold-text tabular-nums">{formatILS(total)}</span>
                </div>

                {error && (
                  <p className="text-sm font-bold text-red-600 text-center mb-4" role="alert">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full py-4 text-white font-black text-lg transition-opacity hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{ background: GOLD, borderRadius: 0 }}
                >
                  {status === "sending" ? "שולח..." : "שליחת הזמנה"}
                </button>

                <p className="text-stone-500 text-xs font-semibold text-center mt-4 leading-relaxed">
                  לאחר השליחה ניצור קשר להשלמת התשלום ותיאום המשלוח.
                  <br />
                  המחירים כוללים מע״מ · חשבונית מס נשלחת במייל.
                </p>
              </div>

              {/* הזמנה גדולה */}
              <div className="p-6" style={{ background: "#0C0A09", borderRadius: 16 }}>
                <p className="text-white font-black text-base mb-2">צריכים כמות גדולה?</p>
                <p className="text-stone-300 text-sm font-semibold leading-relaxed mb-5">
                  מ-30 יחידות יש מחירי עסקים, ואפשר גם למתג את האריזה עם הלוגו שלכם.
                </p>
                <div className="flex flex-col gap-2.5">
                  <Link
                    href="/wholesale"
                    className="btn-gold flex items-center justify-center py-3 font-black text-white text-sm"
                    style={{ borderRadius: 0 }}
                  >
                    למחירי סיטונאות
                  </Link>
                  <a
                    href={WHATSAPP}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center py-3 font-black text-sm transition-colors"
                    style={{ border: `1px solid ${GOLD}`, color: "#c9b894" }}
                  >
                    דברו איתנו ב-WhatsApp
                  </a>
                </div>
              </div>

              <p className="text-stone-500 text-xs font-semibold text-center leading-relaxed px-2">
                בשליחת ההזמנה אתם מאשרים את{" "}
                <Link href="/terms" className="underline hover:text-stone-700">התקנון</Link>{" "}
                ואת{" "}
                <Link href="/returns" className="underline hover:text-stone-700">מדיניות הביטולים</Link>.
                <br />
                {BUSINESS.name} · ע.מ {BUSINESS.taxId}
              </p>
            </div>
          </div>
        </section>

        {/* ── סרגל דביק — מובייל בלבד ─────────────────────────────── */}
        <div
          className={`lg:hidden fixed bottom-0 inset-x-0 z-40 transition-transform duration-300 ${
            showStickyBar ? "translate-y-0" : "translate-y-full"
          }`}
          style={{
            background: "rgba(255,255,255,0.97)",
            backdropFilter: "blur(10px)",
            borderTop: "1px solid rgba(160,144,114,0.3)",
            boxShadow: "0 -4px 20px rgba(12,10,9,0.08)",
            paddingBottom: "env(safe-area-inset-bottom)",
            pointerEvents: showStickyBar ? "auto" : "none",
          }}
          aria-hidden={!showStickyBar}
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="shrink-0">
              <p className="text-stone-500 text-[11px] font-bold leading-none mb-1">
                {qty} × {pack.label} · {units} יח׳
              </p>
              <p className="font-black text-xl gold-text tabular-nums leading-none">{formatILS(total)}</p>
            </div>
            <button
              type="submit"
              disabled={status === "sending"}
              tabIndex={showStickyBar ? 0 : -1}
              className="flex-1 py-3.5 text-white font-black text-base transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{ background: GOLD, borderRadius: 0 }}
            >
              {status === "sending" ? "שולח..." : "שליחת הזמנה"}
            </button>
          </div>
        </div>
      </form>
    </>
  );
}

// ── רכיבי עזר ──────────────────────────────────────────────────

function Field({
  label, name, value, onChange, type = "text", required = false, placeholder, className = "",
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="block text-sm font-black text-[#0C0A09] mb-2">
        {label}{required && <span style={{ color: GOLD }}> *</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-[#FAFAF7] border border-stone-300 text-[#0C0A09] placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors text-base font-semibold"
        style={{ borderRadius: 0 }}
      />
    </div>
  );
}

function Row({ label, value, muted = false, gold = false }: { label: string; value: string; muted?: boolean; gold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={muted ? "text-stone-500 font-semibold" : "text-stone-700"}>{label}</span>
      <span className={`tabular-nums ${gold ? "gold-text font-black" : muted ? "text-stone-500 font-semibold" : "text-[#0C0A09] font-black"}`}>
        {value}
      </span>
    </div>
  );
}

function ConnectorCount({
  label, value, onMinus, onPlus, canMinus, canPlus,
}: {
  label: string;
  value: number;
  onMinus: () => void;
  onPlus: () => void;
  canMinus: boolean;
  canPlus: boolean;
}) {
  return (
    <div className="p-3 text-center" style={{ border: "1px solid rgba(160,144,114,0.25)", borderRadius: 12 }}>
      <div className="text-[#0C0A09] font-black text-sm mb-2">{label}</div>
      <div className="flex items-center justify-center gap-2">
        <button type="button" onClick={onMinus} disabled={!canMinus} aria-label={`פחות ${label}`}
          className="w-9 h-9 flex items-center justify-center font-black disabled:opacity-30"
          style={{ border: `1px solid ${GOLD}`, color: GOLD }}>−</button>
        <span className="w-8 text-center font-black text-lg tabular-nums text-[#0C0A09]">{value}</span>
        <button type="button" onClick={onPlus} disabled={!canPlus} aria-label={`עוד ${label}`}
          className="w-9 h-9 flex items-center justify-center font-black text-white disabled:opacity-30"
          style={{ background: GOLD }}>+</button>
      </div>
    </div>
  );
}
