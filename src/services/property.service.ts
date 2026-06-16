import { prisma } from "@/lib/prisma";
import { PropertyFilters } from "@/types";

export async function getProperties(filters: PropertyFilters = {}) {
  const {
    type, gender, areaId, collegeId, minPrice, maxPrice,
    amenities, isAC, hasWifi, hasParking, hasLaundry, hasAttachedBath,
    sortBy = "newest", search, page = 1, limit = 12,
  } = filters;

  const where: Record<string, unknown> = { isApproved: true, isActive: true };

  if (type) where.type = type;
  if (gender) where.gender = gender;
  if (areaId) where.areaId = areaId;
  if (collegeId) where.collegeId = collegeId;
  if (search) where.name = { contains: search, mode: "insensitive" };

  if (minPrice || maxPrice) {
    where.rooms = {
      some: {
        pricePerMonth: {
          ...(minPrice && { gte: minPrice }),
          ...(maxPrice && { lte: maxPrice }),
        },
      },
    };
  }

  if (amenities?.length) {
    where.amenities = { some: { amenity: { name: { in: amenities } } } };
  }

  if (isAC !== undefined) where.rooms = { some: { isAC } };
  if (hasAttachedBath !== undefined) where.rooms = { some: { hasAttachedBath } };

  const orderBy: Record<string, unknown> =
    sortBy === "rating" ? { avgRating: "desc" }
    : sortBy === "popular" ? { totalReviews: "desc" }
    : { createdAt: "desc" };

  const [properties, total] = await Promise.all([
    prisma.property.findMany({
      where,
      include: {
        area: true,
        college: true,
        rooms: { take: 1, orderBy: { pricePerMonth: "asc" } },
        amenities: { include: { amenity: true } },
        _count: { select: { reviews: true } },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.property.count({ where }),
  ]);

  // client-side price sort since Prisma doesn't support orderBy on relations
  if (sortBy === "price_asc") {
    properties.sort((a, b) => (a.rooms[0]?.pricePerMonth ?? 0) - (b.rooms[0]?.pricePerMonth ?? 0));
  } else if (sortBy === "price_desc") {
    properties.sort((a, b) => (b.rooms[0]?.pricePerMonth ?? 0) - (a.rooms[0]?.pricePerMonth ?? 0));
  }

  return { properties, total, page, totalPages: Math.ceil(total / limit) };
}

export async function getPropertyById(id: string) {
  return prisma.property.findUnique({
    where: { id },
    include: {
      owner: { include: { user: { select: { email: true } } } },
      area: true,
      college: true,
      rooms: true,
      amenities: { include: { amenity: true } },
      reviews: {
        include: { user: { include: { studentProfile: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
}

export async function createProperty(ownerId: string, data: Record<string, unknown>) {
  const { amenityIds, ...propertyData } = data as { amenityIds?: string[]; [key: string]: unknown };
  return prisma.property.create({
    data: {
      ...propertyData,
      ownerId,
      ...(amenityIds?.length && {
        amenities: {
          create: amenityIds.map((amenityId: string) => ({ amenityId })),
        },
      }),
    } as Parameters<typeof prisma.property.create>[0]["data"],
  });
}

export async function updateProperty(id: string, ownerId: string, data: Record<string, unknown>) {
  return prisma.property.update({ where: { id, ownerId }, data: data as Parameters<typeof prisma.property.update>[0]["data"] });
}

export async function deleteProperty(id: string, ownerId: string) {
  return prisma.property.delete({ where: { id, ownerId } });
}

export async function updatePropertyRating(propertyId: string) {
  const reviews = await prisma.review.findMany({ where: { propertyId } });
  if (!reviews.length) return;
  const avg = reviews.reduce((s, r) => s + r.overallRating, 0) / reviews.length;
  await prisma.property.update({
    where: { id: propertyId },
    data: { avgRating: Math.round(avg * 10) / 10, totalReviews: reviews.length },
  });
}
