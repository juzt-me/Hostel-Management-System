import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { confirmPayment } from "@/services/booking.service";

export async function POST(req: NextRequest) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId,
    } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
      return NextResponse.json({ error: "Missing payment fields" }, { status: 400 });
    }

    // Verify signature: HMAC-SHA256 of "order_id|payment_id" using key_secret
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    // Confirm booking and update payment status
    await confirmPayment(bookingId, razorpay_payment_id, razorpay_signature);

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("Payment verification error:", e);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
