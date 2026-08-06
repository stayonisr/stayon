import Nav from "../components/Nav";
import Footer from "../components/Footer";
import OrderClient from "./OrderClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "הזמנה — StayOn | מארז 4 יחידות",
  description:
    "הזמנת StayOn — מארז 4 מטעני חירום ניידים ב-100 ₪. בוחרים כמה USB-C וכמה Lightning, ומ-2 מארזים המשלוח חינם.",
};

export default function OrderPage() {
  return (
    <>
      <Nav dark={false} />
      <main className="bg-white">
        <OrderClient />
      </main>
      <Footer />
    </>
  );
}
