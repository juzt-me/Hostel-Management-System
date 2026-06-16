"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, MapPin, Wifi, Wind, UtensilsCrossed, Star, Building2 } from "lucide-react";
import { formatCurrency } from "@/utils/helpers";
import { addToWishlistAction, removeFromWishlistAction } from "@/actions/cart.actions";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import Badge from "@/components/ui/Badge";

interface PropertyCardProps {
  property: {
    id: string;
    name: string;
    type: string;
    gender: string;
    address: string;
    images: string[];
    avgRating: number;
    totalReviews: number;
    area: { name: string };
    college?: { name: string } | null;
    rooms: { pricePerMonth: number; isAC: boolean }[];
    amenities: { name: string; icon?: string | null }[];
  };
}

export default function PropertyCard({ property }: PropertyCardProps) {
  const { propertyIds, refresh } = useWishlist();
  const { user } = useAuth();
  const router = useRouter();
  const isWishlisted = propertyIds.has(property.id);
  const minPrice = property.rooms[0]?.pricePerMonth ?? 0;
  const hasWifi = property.amenities.some((a) => a.name.toLowerCase().includes("wifi"));
  const hasFood = property.amenities.some((a) => a.name.toLowerCase().includes("food"));
  const isAC = property.rooms[0]?.isAC;

  const [imgError, setImgError] = useState(false);
  const imgSrc = !imgError && property.images[0] ? property.images[0] : null;

  const toggleWishlist = async () => {
    if (!user) {
      router.push(`/login?from=/properties`);
      return;
    }
    if (isWishlisted) {
      await removeFromWishlistAction(property.id);
    } else {
      await addToWishlistAction(property.id);
    }
    refresh();
  };

  return (
    <div className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
      <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-gray-700">
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt={property.name}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Building2 className="h-16 w-16 text-gray-300 dark:text-gray-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        <button
          onClick={toggleWishlist}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-red-500 text-red-500" : "text-gray-500"}`} />
        </button>
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Badge variant={property.gender === "BOYS" ? "info" : property.gender === "GIRLS" ? "danger" : "default"}>
            {property.gender === "BOYS" ? "Boys" : "Girls"}
          </Badge>
          <Badge variant="default">{property.type === "CO_LIVING" ? "Co-Living" : property.type}</Badge>
        </div>
      </div>

      <div className="p-4">
        <Link href={`/properties/${property.id}`}>
          <h3 className="font-semibold text-gray-900 hover:text-blue-600 dark:text-gray-100 line-clamp-1 transition-colors">
            {property.name}
          </h3>
        </Link>

        <div className="mt-1 flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
          <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
          <span className="line-clamp-1">{property.area.name}, Coimbatore</span>
        </div>

        {property.college && (
          <p className="mt-0.5 text-xs text-gray-400">Near {property.college.name}</p>
        )}

        <div className="mt-2 flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{property.avgRating.toFixed(1)}</span>
            <span className="text-xs text-gray-400">({property.totalReviews})</span>
          </div>
          <div className="flex gap-2">
            {hasWifi && <Wifi className="h-3.5 w-3.5 text-blue-500" title="WiFi" />}
            {hasFood && <UtensilsCrossed className="h-3.5 w-3.5 text-green-500" title="Food Included" />}
            {isAC && <Wind className="h-3.5 w-3.5 text-cyan-500" title="AC" />}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-blue-600">{formatCurrency(minPrice)}</span>
            <span className="text-xs text-gray-400">/month</span>
          </div>
          <Link
            href={`/properties/${property.id}`}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
