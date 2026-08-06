import Nav from "./Nav";
import Footer from "./Footer";
import { BUSINESS } from "@/lib/store";

const GOLD = "#a09072";

export function LegalPage({
  eyebrow,
  title,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Nav dark={false} />
      <main className="bg-white">
        <section className="pt-28 pb-10 px-5" style={{ borderBottom: "1px solid rgba(160,144,114,0.15)" }}>
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-black tracking-[0.3em] uppercase mb-4" style={{ color: GOLD }}>{eyebrow}</p>
            <h1 className="text-[#0C0A09] mb-3" style={{ fontSize: "clamp(1.9rem, 4vw, 2.8rem)", fontWeight: 900, letterSpacing: "-0.03em" }}>
              {title}
            </h1>
            <p className="text-stone-500 text-sm font-bold">עודכן: {updated}</p>
          </div>
        </section>

        <section className="py-12 md:py-16 px-5 section-cream">
          <div className="max-w-3xl mx-auto legal-body">{children}</div>
        </section>

        <section className="py-10 px-5 bg-white">
          <div className="max-w-3xl mx-auto text-stone-500 text-sm font-semibold leading-relaxed">
            <p className="font-black text-[#0C0A09] mb-2">פרטי העסק</p>
            <p>
              {BUSINESS.name} · עוסק מורשה {BUSINESS.taxId}
              <br />
              {BUSINESS.address}
              <br />
              טלפון: <a href={`tel:${BUSINESS.phone}`} className="underline">{BUSINESS.phone}</a>
              {" · "}
              אימייל: <a href={`mailto:${BUSINESS.email}`} className="underline">{BUSINESS.email}</a>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="text-[#0C0A09] font-black text-xl mt-9 mb-3 first:mt-0">{children}</h2>;
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className="text-stone-700 font-semibold leading-relaxed mb-4">{children}</p>;
}

export function UL({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="flex flex-col gap-2.5 mb-5">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3">
          <span className="w-1.5 h-1.5 rounded-full shrink-0 mt-2.5" style={{ background: GOLD }} />
          <span className="text-stone-700 font-semibold leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  );
}
