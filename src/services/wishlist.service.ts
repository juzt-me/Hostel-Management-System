import { prisma } from "@/lib/prisma";

export async function getWishlist(userId: string) {
  return prisma.wishlist.upsert({
    where: { userId },
    create: { userId },
    update: {},
    include: {
      items: {
        include: {
          property: {
            include: { area: true, rooms: { take: 1, orderBy: { pricePerMonth: "asc" } } },
          },
        },
      },
    },
  });
}

export async function addToWishlist(userId: string, propertyId: string) {
  const wishlist = await prisma.wishlist.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
  return prisma.wishlistItem.upsert({
    where: { wishlistId_propertyId: { wishlistId: wishlist.id, propertyId } },
    create: { wishlistId: wishlist.id, propertyId },
    update: {},
  });
}

export async function removeFromWishlist(userId: string, propertyId: string) {
  const wishlist = await prisma.wishlist.findUnique({ where: { userId } });
  if (!wishlist) return;
  await prisma.wishlistItem.deleteMany({
    where: { wishlistId: wishlist.id, propertyId },
  });
}
