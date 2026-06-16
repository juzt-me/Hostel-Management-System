import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { verifyAccessToken } from "@/lib/jwt";
import { getWishlist } from "@/services/wishlist.service";
import PropertyCard from "@/components/property/PropertyCard";
import { Heart } from "lucide-react";

export default async function WishlistPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { userId } = verifyAccessToken(token);
  const wishlist = await getWishlist(userId);

  if (!wishlist.items.length) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Heart className="h-16 w-16 text-gray-300" />
        <h2 className="text-xl font-semibold text-gray-500">Your wishlist is empty</h2>
        <Link href="/properties" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          Browse Properties
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">My Wishlist ({wishlist.items.length})</h1>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {wishlist.items.map((item) => (
          <PropertyCard
            key={item.id}
            property={{ ...item.property, amenities: item.property.amenities?.map((a: { amenity: { name: string; icon?: string | null } }) => a.amenity) ?? [] }}
          />
        ))}
      </div>
    </div>
  );
}
