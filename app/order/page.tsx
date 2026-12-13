import Nav from "../components/Nav";
import Footer from "../components/Footer";
import OrderClient from "./OrderClient";
import Faq from "../components/Faq";
import { getPack, type PackId } from "@/lib/store";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "הזמנה — StayOn | מארזי מטעני חירום",
  description:
    "הזמנת StayOn — מארז 3 מטעני חירום ב-79 ₪ או מארז 6 ב-129 ₪, כולל משלוח לנקודת חלוקה. בוחרים כמה USB-C וכמה Lightning.",
};

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ pack?: string }>;
}) {
  const { pack } = await searchParams;
  const initialPack: PackId = getPack(pack ?? "")?.id ?? "pack6";
  return (
    <>
      <Nav dark={false} />
      <main className="bg-white">
        <OrderClient key={initialPack} initialPack={initialPack} />
        <Faq />
      </main>
      <Footer />
    </>
  );
}

