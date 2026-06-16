import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { confirmPayment } from "@/services/booking.service";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  // Use RAZORPAY_WEBHOOK_SECRET if set, otherwise fall back to KEY_SECRET
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET!;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  if (!signature || signature !== expected) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body);

  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    const { id: paymentId, order_id, notes } = payment;

    // bookingId is stored in notes when creating the Razorpay order
    const bookingId = notes?.bookingId;
    if (!bookingId) {
      return NextResponse.json({ error: "Missing bookingId in notes" }, { status: 400 });
    }

    await confirmPayment(bookingId, paymentId, signature);
  }

  return NextResponse.json({ status: "ok" });
}
