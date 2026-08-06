"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { BRANDING_AREA, WHATSAPP } from "@/lib/store";

const GOLD = "#a09072";

const { boxFace, sticker } = BRANDING_AREA;
// המדבקה ביחס לפאה: 50/78 ברוחב, 30/38 בגובה
const STICKER_W_PCT = (sticker.width / boxFace.width) * 100;
const STICKER_H_PCT = (sticker.height / boxFace.height) * 100;

export default function BrandingMockup() {
  const [logo, setLogo] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [scale, setScale] = useState(85); // אחוז מתוך שטח המדבקה
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setError("");
    if (!f.type.startsWith("image/")) {
      setError("אפשר להעלות קובץ תמונה בלבד (PNG, JPG, SVG).");
      return;
    }
    if (f.size > 8 * 1024 * 1024) {
      setError("הקובץ גדול מדי — עד 8MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setLogo(ev.target?.result as string);
      setFileName(f.name);
    };
    reader.readAsDataURL(f);
  }

  function reset() {
    setLogo(null);
    setFileName("");
    setScale(85);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="grid md:grid-cols-[1.1fr_1fr] gap-6 items-start">
      {/* ── תצוגה ─────────────────────────────────────────────── */}
      <div
        className="relative flex flex-col items-center justify-center p-8 md:p-10"
        style={{ background: "#faf9f7", border: "1px solid rgba(160,144,114,0.2)", borderRadius: 16, minHeight: 340 }}
      >
        <div
          className="absolute pointer-events-none"
          style={{
            width: 380, height: 260, borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(160,144,114,0.18) 0%, transparent 70%)",
            filter: "blur(40px)",
          }}
        />

        {/* פאת האריזה — 78 × 38 מ״מ בפרופורציה מדויקת */}
        <div
          className="relative z-10 flex items-center justify-center bg-white"
          style={{
            width: "min(100%, 420px)",
            aspectRatio: `${boxFace.width} / ${boxFace.height}`,
            border: "1px solid rgba(160,144,114,0.35)",
            borderRadius: 6,
            boxShadow: "0 12px 30px rgba(12,10,9,0.10)",
          }}
        >
          {/* אזור המדבקה — 50 × 30 מ״מ */}
          <div
            className="relative flex items-center justify-center"
            style={{
              width: `${STICKER_W_PCT}%`,
              height: `${STICKER_H_PCT}%`,
              border: logo ? "1px solid rgba(160,144,114,0.35)" : "1.5px dashed rgba(160,144,114,0.55)",
              background: logo ? "white" : "transparent",
            }}
          >
            {logo ? (
              <Image
                src={logo}
                alt="הלוגו שלכם על האריזה"
                fill
                unoptimized
                className="object-contain p-[2%]"
                style={{ transform: `scale(${scale / 100})`, filter: "grayscale(1) contrast(1.35) brightness(0.85)" }}
              />
            ) : (
              <span className="text-[11px] md:text-xs font-black text-center px-2" style={{ color: "#b8a888" }}>
                אזור המדבקה
                <br />
                {sticker.width} × {sticker.height} מ״מ
              </span>
            )}
          </div>
        </div>

        <p className="relative z-10 text-stone-500 text-xs font-bold mt-5 text-center leading-relaxed">
          הדמיה של הפאה הריקה באריזה ({boxFace.width} × {boxFace.height} מ״מ)
          <br />
          המדבקה מודפסת ב{BRANDING_AREA.ink} · {sticker.width} × {sticker.height} מ״מ
        </p>
      </div>

      {/* ── בקרות ─────────────────────────────────────────────── */}
      <div className="flex flex-col gap-5">
        <div>
          <h3 className="text-[#0C0A09] font-black text-lg mb-2">רוצים לראות איך זה ייראה?</h3>
          <p className="text-stone-600 text-sm font-semibold leading-relaxed">
            העלו את הלוגו שלכם וקבלו הדמיה בפרופורציות האמיתיות של המדבקה על האריזה.
            ההדמיה מוצגת בשחור-לבן, כפי שהמדבקה מודפסת בפועל.
          </p>
        </div>

        <label
          className="flex items-center justify-center gap-3 px-5 py-4 cursor-pointer transition-colors font-black text-sm"
          style={{ border: `1.5px dashed ${GOLD}`, color: "#5a4a32", background: "white" }}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          {fileName ? (fileName.length > 26 ? fileName.slice(0, 24) + "…" : fileName) : "העלאת לוגו (PNG / JPG / SVG)"}
          <input ref={inputRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
        </label>

        {error && <p className="text-sm font-bold text-red-600" role="alert">{error}</p>}

        {logo && (
          <>
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-xs font-black tracking-[0.15em] uppercase text-stone-500">גודל בתוך המדבקה</span>
                <span className="text-xs font-black text-stone-600 tabular-nums">{scale}%</span>
              </div>
              <input
                type="range"
                min={40}
                max={100}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-full"
                style={{ accentColor: GOLD }}
                aria-label="גודל הלוגו בתוך המדבקה"
              />
            </div>
            <button
              type="button"
              onClick={reset}
              className="self-start text-xs font-black underline text-stone-500 hover:text-stone-800 transition-colors"
            >
              איפוס והעלאת לוגו אחר
            </button>
          </>
        )}

        <div className="p-5" style={{ background: "rgba(160,144,114,0.07)", borderInlineStart: `3px solid ${GOLD}` }}>
          <p className="text-[#0C0A09] font-black text-sm mb-2">מוכנים להזמין ממותג?</p>
          <p className="text-stone-600 text-sm font-semibold leading-relaxed mb-4">
            שלחו לנו את קובץ הלוגו ונחזור אליכם עם הצעה ודוגמת הדפסה.
            להדפסה איכותית מומלץ קובץ וקטורי (SVG / AI / PDF) או PNG ברקע שקוף.
          </p>
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold inline-flex items-center justify-center px-6 py-3 font-black text-white text-sm"
            style={{ borderRadius: 0 }}
          >
            שליחת לוגו ב-WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
