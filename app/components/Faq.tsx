const FAQ = [
  {
    q: "כמה טעינה זה נותן?",
    a: "סוללה של 2,500 mAh מוסיפה בערך שליש עד קרוב לחצי סוללה — תלוי בדגם הטלפון. זה מספיק לעוד כמה שעות של הודעות, ניווט ושיחות עד שמגיעים למטען.",
  },
  {
    q: "איזה חיבור מתאים לי?",
    a: "אייפון 15 ומעלה ורוב מכשירי האנדרואיד — USB-C. אייפון 14 ומטה — Lightning. אפשר לשלב את שני הסוגים באותה הזמנה.",
  },
  {
    q: "צריך לטעון אותו לפני השימוש?",
    a: "לא. המטען מגיע טעון ומוכן — פותחים את האריזה, מחברים לטלפון והטעינה מתחילה.",
  },
  {
    q: "אפשר להשתמש בו שוב?",
    a: "StayOn הוא מטען חירום חד-פעמי. אחרי השימוש משליכים אותו לפח סוללות ייעודי למחזור.",
  },
  {
    q: "מתי זה מגיע?",
    a: "משלוח לנקודת חלוקה מגיע בדרך כלל תוך 2–4 ימי עסקים, ושליח עד הבית תוך 1–3 ימי עסקים.",
  },
];

export default function Faq() {
  return (
    <section className="py-16 md:py-20 px-5 bg-white">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-[#0C0A09] text-center mb-8" style={{ fontSize: "clamp(1.6rem, 3.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em" }}>
          שאלות נפוצות
        </h2>
        <div className="flex flex-col gap-3">
          {FAQ.map((f) => (
            <details key={f.q} className="group p-5" style={{ border: "1px solid rgba(160,144,114,0.25)", borderRadius: 12 }}>
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-[#0C0A09] font-black">
                {f.q}
                <span className="text-xl transition-transform group-open:rotate-45" style={{ color: "#a09072" }}>+</span>
              </summary>
              <p className="text-stone-600 font-semibold leading-relaxed mt-3">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
