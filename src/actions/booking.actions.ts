"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifyAccessToken } from "@/lib/jwt";
import { createBooking, cancelBooking } from "@/services/booking.service";
import { bookingSchema } from "@/validations/schemas";
import { ActionResult } from "@/types";

async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) throw new Error("Unauthorized");
  return verifyAccessToken(token);
}

export async function createBookingAction(formData: FormData): Promise<ActionResult<{ bookingId: string; razorpayOrderId: string; amount: number }>> {
  try {
    const user = await getAuthUser();
    const parsed = bookingSchema.safeParse({
      propertyId: formData.get("propertyId"),
      roomId: formData.get("roomId"),
      checkInDate: formData.get("checkInDate"),
      durationMonths: Number(formData.get("durationMonths")),
    });
    if (!parsed.success) return { success: false, error: parsed.error.errors[0].message };

    const result = await createBooking(
      user.userId,
      parsed.data.propertyId,
      parsed.data.roomId,
      parsed.data.checkInDate,
      parsed.data.durationMonths
    );

    revalidatePath("/bookings");
    return { success: true, data: { bookingId: result.booking.id, razorpayOrderId: result.razorpayOrderId, amount: result.amount } };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function cancelBookingAction(bookingId: string): Promise<ActionResult> {
  try {
    const user = await getAuthUser();
    await cancelBooking(bookingId, user.userId);
    revalidatePath("/bookings");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}
