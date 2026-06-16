"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifyAccessToken } from "@/lib/jwt";
import { propertySchema, roomSchema, reviewSchema } from "@/validations/schemas";
import { createProperty, updateProperty, deleteProperty, updatePropertyRating } from "@/services/property.service";
import { prisma } from "@/lib/prisma";
import { ActionResult } from "@/types";

async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) throw new Error("Unauthorized");
  return verifyAccessToken(token);
}

export async function createPropertyAction(formData: FormData): Promise<ActionResult> {
  try {
    const user = await getAuthUser();
    const ownerProfile = await prisma.ownerProfile.findUnique({ where: { userId: user.userId } });
    if (!ownerProfile) throw new Error("Owner profile not found");

    const amenityNames = formData.getAll("amenityNames") as string[];
    const images = formData.getAll("images") as string[];
    const data = {
      name: formData.get("name"),
      description: formData.get("description"),
      type: formData.get("type"),
      gender: formData.get("gender"),
      areaId: formData.get("areaId"),
      collegeId: formData.get("collegeId") || undefined,
      address: formData.get("address"),
      latitude: Number(formData.get("latitude")),
      longitude: Number(formData.get("longitude")),
      distanceFromCollege: formData.get("distanceFromCollege") ? Number(formData.get("distanceFromCollege")) : undefined,
      amenityIds: [] as string[],
    };

    const parsed = propertySchema.safeParse(data);
    if (!parsed.success) return { success: false, error: parsed.error.errors[0].message };

    // Resolve amenity names to IDs
    let amenityIds: string[] = [];
    if (amenityNames.length > 0) {
      const amenities = await prisma.amenity.findMany({ where: { name: { in: amenityNames } } });
      amenityIds = amenities.map((a) => a.id);
    }

    await createProperty(ownerProfile.id, { ...parsed.data, images, amenityIds });
    revalidatePath("/properties");
    revalidatePath("/owner/properties");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function updatePropertyAction(id: string, formData: FormData): Promise<ActionResult> {
  try {
    const user = await getAuthUser();
    const ownerProfile = await prisma.ownerProfile.findUnique({ where: { userId: user.userId } });
    if (!ownerProfile) throw new Error("Not authorized");

    const amenityNames = formData.getAll("amenityNames") as string[];
    const images = formData.getAll("images") as string[];
    const data = {
      name: formData.get("name"),
      description: formData.get("description"),
      type: formData.get("type"),
      gender: formData.get("gender"),
      areaId: formData.get("areaId"),
      address: formData.get("address"),
      latitude: Number(formData.get("latitude")),
      longitude: Number(formData.get("longitude")),
      distanceFromCollege: formData.get("distanceFromCollege") ? Number(formData.get("distanceFromCollege")) : null,
      isActive: formData.get("isActive") === "true",
      images,
    };

    await prisma.property.update({ where: { id, ownerId: ownerProfile.id }, data });

    // Sync amenities
    if (amenityNames.length > 0) {
      const amenities = await prisma.amenity.findMany({ where: { name: { in: amenityNames } } });
      await prisma.propertyAmenity.deleteMany({ where: { propertyId: id } });
      await prisma.propertyAmenity.createMany({
        data: amenities.map((a) => ({ propertyId: id, amenityId: a.id })),
      });
    }

    revalidatePath(`/properties/${id}`);
    revalidatePath("/owner/properties");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function deletePropertyAction(id: string): Promise<ActionResult> {
  try {
    const user = await getAuthUser();
    const ownerProfile = await prisma.ownerProfile.findUnique({ where: { userId: user.userId } });
    if (!ownerProfile) throw new Error("Not authorized");
    await deleteProperty(id, ownerProfile.id);
    revalidatePath("/owner/properties");
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function createRoomAction(formData: FormData): Promise<ActionResult> {
  try {
    await getAuthUser();
    const parsed = roomSchema.safeParse({
      propertyId: formData.get("propertyId"),
      roomNumber: formData.get("roomNumber"),
      type: formData.get("type"),
      totalBeds: Number(formData.get("totalBeds")),
      availableBeds: Number(formData.get("availableBeds")),
      pricePerMonth: Number(formData.get("pricePerMonth")),
      securityDeposit: Number(formData.get("securityDeposit")),
      isAC: formData.get("isAC") === "true",
      hasAttachedBath: formData.get("hasAttachedBath") === "true",
    });
    if (!parsed.success) return { success: false, error: parsed.error.errors[0].message };
    await prisma.room.create({ data: parsed.data });
    revalidatePath(`/properties/${parsed.data.propertyId}`);
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}

export async function createReviewAction(formData: FormData): Promise<ActionResult> {
  try {
    const user = await getAuthUser();
    const parsed = reviewSchema.safeParse({
      propertyId: formData.get("propertyId"),
      overallRating: Number(formData.get("overallRating")),
      foodRating: formData.get("foodRating") ? Number(formData.get("foodRating")) : undefined,
      cleanlinessRating: formData.get("cleanlinessRating") ? Number(formData.get("cleanlinessRating")) : undefined,
      securityRating: formData.get("securityRating") ? Number(formData.get("securityRating")) : undefined,
      wifiRating: formData.get("wifiRating") ? Number(formData.get("wifiRating")) : undefined,
      staffRating: formData.get("staffRating") ? Number(formData.get("staffRating")) : undefined,
      roomRating: formData.get("roomRating") ? Number(formData.get("roomRating")) : undefined,
      comment: formData.get("comment") as string,
    });
    if (!parsed.success) return { success: false, error: parsed.error.errors[0].message };

    await prisma.review.upsert({
      where: { userId_propertyId: { userId: user.userId, propertyId: parsed.data.propertyId } },
      create: { userId: user.userId, ...parsed.data },
      update: parsed.data,
    });

    await updatePropertyRating(parsed.data.propertyId);
    revalidatePath(`/properties/${parsed.data.propertyId}`);
    return { success: true };
  } catch (e) {
    return { success: false, error: (e as Error).message };
  }
}
