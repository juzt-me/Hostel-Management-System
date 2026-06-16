import { prisma } from "@/lib/prisma";

export async function getOrCreateCart(userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
    include: {
      items: {
        include: { property: { include: { area: true } }, },
      },
    },
  });
}

export async function addToCart(
  userId: string,
  propertyId: string,
  roomId?: string,
  durationMonths = 1,
  checkInDate?: string
) {
  const cart = await getOrCreateCart(userId);
  return prisma.cartItem.upsert({
    where: { id: `${cart.id}-${propertyId}` },
    create: {
      cartId: cart.id,
      propertyId,
      roomId,
      durationMonths,
      checkInDate: checkInDate ? new Date(checkInDate) : undefined,
    },
    update: { durationMonths, roomId, checkInDate: checkInDate ? new Date(checkInDate) : undefined },
  });
}

export async function removeFromCart(userId: string, cartItemId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) return;
  await prisma.cartItem.deleteMany({ where: { id: cartItemId, cartId: cart.id } });
}

export async function clearCart(userId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) return;
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
}
