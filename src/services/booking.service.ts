import { prisma } from "@/lib/prisma";
import { calculateBookingTotal } from "@/utils/helpers";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function createBooking(
  userId: string,
  propertyId: string,
  roomId: string,
  checkInDate: string,
  durationMonths: number
) {
  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room || room.availableBeds === 0) throw new Error("Room not available");

  const { totalRent, securityDeposit, serviceCharge, gst, grandTotal } =
    calculateBookingTotal(room.pricePerMonth, room.securityDeposit, durationMonths);

  const booking = await prisma.booking.create({
    data: {
      userId,
      propertyId,
      roomId,
      checkInDate: new Date(checkInDate),
      durationMonths,
      totalAmount: totalRent,
      securityDeposit,
      serviceCharge,
      gst,
      grandTotal,
    },
  });

  const order = await razorpay.orders.create({
    amount: Math.round(grandTotal * 100),
    currency: "INR",
    receipt: booking.id.slice(0, 40), // Razorpay receipt max 40 chars
    notes: {
      bookingId: booking.id,
      propertyId,
      userId,
    },
  });

  await prisma.payment.create({
    data: { bookingId: booking.id, razorpayOrderId: order.id, amount: grandTotal },
  });

  return { booking, razorpayOrderId: order.id, amount: grandTotal };
}

export async function confirmPayment(
  bookingId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
) {
  const booking = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CONFIRMED" },
    include: { room: true },
  });

  await prisma.payment.update({
    where: { bookingId },
    data: { razorpayPaymentId, razorpaySignature, status: "SUCCESS" },
  });

  await prisma.room.update({
    where: { id: booking.roomId },
    data: { availableBeds: { decrement: 1 } },
  });

  await prisma.notification.create({
    data: {
      userId: booking.userId,
      type: "BOOKING",
      title: "Booking Confirmed!",
      message: `Your booking has been confirmed. Check-in: ${booking.checkInDate.toDateString()}`,
    },
  });

  return booking;
}

export async function cancelBooking(bookingId: string, userId: string) {
  const booking = await prisma.booking.findFirst({ where: { id: bookingId, userId } });
  if (!booking) throw new Error("Booking not found");
  if (booking.status === "CANCELLED") throw new Error("Already cancelled");

  await prisma.booking.update({ where: { id: bookingId }, data: { status: "CANCELLED" } });
  await prisma.payment.update({ where: { bookingId }, data: { status: "REFUNDED" } });

  if (booking.status === "CONFIRMED") {
    await prisma.room.update({ where: { id: booking.roomId }, data: { availableBeds: { increment: 1 } } });
  }
}

export async function getUserBookings(userId: string) {
  return prisma.booking.findMany({
    where: { userId },
    include: { property: true, room: true, payment: true },
    orderBy: { createdAt: "desc" },
  });
}
