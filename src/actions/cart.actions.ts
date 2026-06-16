"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifyAccessToken } from "@/lib/jwt";
import { addToCart, removeFromCart, clearCart } from "@/services/cart.service";
import { addToWishlist, removeFromWishlist } from "@/services/wishlist.service";
import { cartItemSchema } from "@/validations/schemas";
import { ActionResult } from "@/types";

async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) throw new Error("Unauthorized");
  return verifyAccessToken(token);
}

export async function addToCartAction(formData: FormData): Promise<ActionResult> {
  try {
    const user = await getAuthUser();
    const parsed = cartItemSchema.safeParse({
      propertyId: formData.get("propertyId"),
      roomId: formData.get("roomId") || undefined,
      durationMonths: formData.get("durationMonths") ? Number(formData.get("durationMonths")) : 1,
      checkInDate: formData.get("checkInDate") || undefined,
    });
    if (!parsed.success) return { success: false, error: parsed.error.errors[0].message };
    await addToCart(user.userId, parsed.data.propertyId, parsed.data.roomId, parsed.data.durationMonths, parsed.data.checkInDate);
    revalidatePath("/cart");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function removeFromCartAction(cartItemId: string): Promise<ActionResult> {
  try {
    const user = await getAuthUser();
    await removeFromCart(user.userId, cartItemId);
    revalidatePath("/cart");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function clearCartAction(): Promise<ActionResult> {
  try {
    const user = await getAuthUser();
    await clearCart(user.userId);
    revalidatePath("/cart");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function addToWishlistAction(propertyId: string): Promise<ActionResult> {
  try {
    const user = await getAuthUser();
    await addToWishlist(user.userId, propertyId);
    revalidatePath("/wishlist");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function removeFromWishlistAction(propertyId: string): Promise<ActionResult> {
  try {
    const user = await getAuthUser();
    await removeFromWishlist(user.userId, propertyId);
    revalidatePath("/wishlist");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}
