import { Resend } from "resend";
import { SHIPPING, BUSINESS, MAX_PACKS_PER_ORDER, getPack, formatILS, type ShippingId } from "@/lib/store";

const TO = "hello@stayon.co.il";
const FROM = "StayOn <noreply@stayon.co.il>";

function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return Response.json({ ok: false, error: "server_not_configured" }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  // ── ולידציה ──────────────────────────────────────────────────
  const pack = getPack(String(body.packId ?? ""));
  const qty = Number(body.qty);
  if (!pack || !Number.isInteger(qty) || qty < 1 || qty > MAX_PACKS_PER_ORDER) {
    return Response.json({ ok: false, error: "invalid_pack" }, { status: 400 });
  }
  const units = pack.units * qty;
  const totalUsbC = Number(body.usbC);
  if (!Number.isInteger(totalUsbC) || totalUsbC < 0 || totalUsbC > units) {
    return Response.json({ ok: false, error: "invalid_connectors" }, { status: 400 });
  }
  const totalLightning = units - totalUsbC;

  const shippingId = String(body.shipping ?? "") as ShippingId;
  const shippingOption = SHIPPING.find((s) => s.id === shippingId);
  if (!shippingOption) {
    return Response.json({ ok: false, error: "invalid_shipping" }, { status: 400 });
  }

  const customer = (body.customer ?? {}) as Record<string, unknown>;
  const name = String(customer.name ?? "").trim();
  const phone = String(customer.phone ?? "").trim();
  const email = String(customer.email ?? "").trim();
  const city = String(customer.city ?? "").trim();
  const address = String(customer.address ?? "").trim();
  const notes = String(customer.notes ?? "").trim();

  if (!name || !phone || !email) {
    return Response.json({ ok: false, error: "missing_fields" }, { status: 400 });
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return Response.json({ ok: false, error: "invalid_email" }, { status: 400 });
  }
  if (shippingId !== "self" && (!city || !address)) {
    return Response.json({ ok: false, error: "missing_address" }, { status: 400 });
  }

  // ── חישוב מחדש בצד השרת (לא סומכים על המחיר מהדפדפן) ─────────
  const subtotal = pack.price * qty;
  const shippingCost = shippingOption.price;
  const total = subtotal + shippingCost;

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;direction:rtl;text-align:right;color:#0C0A09;line-height:1.7">
      <h2 style="margin:0 0 6px;color:#a09072">הזמנה חדשה מהאתר — ${esc(name)}</h2>
      <p style="margin:0 0 20px;font-size:22px;font-weight:bold">${formatILS(total)}</p>

      <h3 style="margin:0 0 8px;font-size:15px;border-bottom:1px solid #e7e0d0;padding-bottom:4px">פרטי הלקוח</h3>
      <table style="border-collapse:collapse;font-size:15px;margin-bottom:20px">
        <tr><td style="padding:4px 14px 4px 0;font-weight:bold">שם</td><td>${esc(name)}</td></tr>
        <tr><td style="padding:4px 14px 4px 0;font-weight:bold">טלפון</td><td><a href="tel:${esc(phone)}">${esc(phone)}</a></td></tr>
        <tr><td style="padding:4px 14px 4px 0;font-weight:bold">אימייל</td><td>${esc(email)}</td></tr>
        ${city ? `<tr><td style="padding:4px 14px 4px 0;font-weight:bold">עיר</td><td>${esc(city)}</td></tr>` : ""}
        ${address ? `<tr><td style="padding:4px 14px 4px 0;font-weight:bold">כתובת</td><td>${esc(address)}</td></tr>` : ""}
        ${notes ? `<tr><td style="padding:4px 14px 4px 0;font-weight:bold;vertical-align:top">הערות</td><td>${esc(notes).replace(/\n/g, "<br />")}</td></tr>` : ""}
      </table>

      <h3 style="margin:0 0 8px;font-size:15px;border-bottom:1px solid #e7e0d0;padding-bottom:4px">ההזמנה</h3>
      <table style="border-collapse:collapse;font-size:15px;margin-bottom:20px">
        <tr><td style="padding:4px 14px 4px 0;font-weight:bold">סה״כ יחידות</td><td>${units} (${totalUsbC} USB-C · ${totalLightning} Lightning)</td></tr>
        <tr><td style="padding:4px 14px 4px 0;font-weight:bold">מארזים</td><td>${qty} × ${esc(pack.label)} (${formatILS(pack.price)}) = ${formatILS(subtotal)}</td></tr>
        <tr><td style="padding:4px 14px 4px 0;font-weight:bold">משלוח</td><td>${esc(shippingOption.label)} — ${shippingCost === 0 ? "כלול" : formatILS(shippingCost)}</td></tr>
        <tr><td style="padding:8px 14px 4px 0;font-weight:bold;font-size:17px">סה״כ לתשלום</td><td style="padding-top:8px;font-weight:bold;font-size:17px">${formatILS(total)}</td></tr>
      </table>

      <p style="color:#78716c;font-size:13px">ניתן להשיב למייל זה כדי לפנות ישירות ללקוח · ${BUSINESS.site}</p>
    </div>`;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: FROM,
      to: [TO],
      replyTo: email,
      subject: `הזמנה חדשה — ${name} · ${formatILS(total)}`,
      html,
    });
    if (error) {
      return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
    }
    return Response.json({ ok: true, total });
  } catch {
    return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
  }
}
