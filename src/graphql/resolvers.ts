import { prisma } from "@/lib/prisma";
import { getProperties, getPropertyById } from "@/services/property.service";
import { createBooking, cancelBooking, getUserBookings } from "@/services/booking.service";
import { getWishlist, addToWishlist, removeFromWishlist } from "@/services/wishlist.service";
import { JWTPayload } from "@/lib/jwt";

interface Context {
  user?: JWTPayload;
}

export const resolvers = {
  Query: {
    getProperties: (_: unknown, { filters }: { filters: Record<string, unknown> }) =>
      getProperties(filters),

    getPropertyById: (_: unknown, { id }: { id: string }) =>
      getPropertyById(id),

    getBookings: async (_: unknown, __: unknown, { user }: Context) => {
      if (!user) throw new Error("Unauthorized");
      return getUserBookings(user.userId);
    },

    getWishlist: async (_: unknown, __: unknown, { user }: Context) => {
      if (!user) throw new Error("Unauthorized");
      return getWishlist(user.userId);
    },

    getReviews: (_: unknown, { propertyId }: { propertyId: string }) =>
      prisma.review.findMany({
        where: { propertyId },
        include: { user: { include: { studentProfile: true } } },
        orderBy: { createdAt: "desc" },
      }),

    getAreas: () => prisma.area.findMany(),
    getColleges: () => prisma.college.findMany(),
    getAmenities: () => prisma.amenity.findMany(),
  },

  Mutation: {
    createBooking: async (
      _: unknown,
      args: { propertyId: string; roomId: string; checkInDate: string; durationMonths: number },
      { user }: Context
    ) => {
      if (!user) throw new Error("Unauthorized");
      await createBooking(user.userId, args.propertyId, args.roomId, args.checkInDate, args.durationMonths);
      return { success: true, message: "Booking created" };
    },

    cancelBooking: async (_: unknown, { bookingId }: { bookingId: string }, { user }: Context) => {
      if (!user) throw new Error("Unauthorized");
      await cancelBooking(bookingId, user.userId);
      return { success: true, message: "Booking cancelled" };
    },

    createReview: async (
      _: unknown,
      args: { propertyId: string; overallRating: number; comment?: string },
      { user }: Context
    ) => {
      if (!user) throw new Error("Unauthorized");
      await prisma.review.upsert({
        where: { userId_propertyId: { userId: user.userId, propertyId: args.propertyId } },
        create: { userId: user.userId, propertyId: args.propertyId, overallRating: args.overallRating, comment: args.comment },
        update: { overallRating: args.overallRating, comment: args.comment },
      });
      return { success: true };
    },

    addToWishlist: async (_: unknown, { propertyId }: { propertyId: string }, { user }: Context) => {
      if (!user) throw new Error("Unauthorized");
      await addToWishlist(user.userId, propertyId);
      return { success: true };
    },

    removeFromWishlist: async (_: unknown, { propertyId }: { propertyId: string }, { user }: Context) => {
      if (!user) throw new Error("Unauthorized");
      await removeFromWishlist(user.userId, propertyId);
      return { success: true };
    },
  },

  Property: {
    amenities: (parent: { amenities: Array<{ amenity: unknown }> }) =>
      parent.amenities.map((a) => a.amenity),
  },

  Review: {
    user: (parent: { user: { studentProfile?: { name?: string; profilePicture?: string } } }) => ({
      name: parent.user.studentProfile?.name,
      profilePicture: parent.user.studentProfile?.profilePicture,
    }),
  },
};
