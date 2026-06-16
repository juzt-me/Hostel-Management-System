import { notFound } from "next/navigation";
import { getPropertyById } from "@/services/property.service";
import { formatCurrency } from "@/utils/helpers";
import StarRating from "@/components/ui/StarRating";
import Badge from "@/components/ui/Badge";
import BookingWidget from "@/components/booking/BookingWidget";
import ReviewForm from "@/components/property/ReviewForm";
import { MapPin, Wifi, Wind, UtensilsCrossed, Car, ShieldCheck, Droplets, Phone } from "lucide-react";

const amenityIcons: Record<string, React.ReactNode> = {
  WiFi: <Wifi className="h-4 w-4" />,
  AC: <Wind className="h-4 w-4" />,
  Food: <UtensilsCrossed className="h-4 w-4" />,
  Parking: <Car className="h-4 w-4" />,
  Security: <ShieldCheck className="h-4 w-4" />,
  Laundry: <Droplets className="h-4 w-4" />,
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PropertyDetailPage({ params }: PageProps) {
  const { id } = await params;
  const property = await getPropertyById(id);
  if (!property) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Images */}
          <div className="grid grid-cols-2 gap-2 overflow-hidden rounded-xl">
            {property.images.slice(0, 4).map((img, i) => (
              <div key={i} className={`relative overflow-hidden rounded-xl ${i === 0 ? "col-span-2 h-64" : "h-40"}`}>
                <img src={img} alt={property.name} className="h-full w-full object-cover" />
              </div>
            ))}
            {!property.images.length && (
              <div className="col-span-2 h-64 bg-gray-200 dark:bg-gray-700 rounded-xl flex items-center justify-center text-gray-400">No images</div>
            )}
          </div>

          {/* Header */}
          <div>
            <div className="flex flex-wrap gap-2 mb-2">
              <Badge variant={property.gender === "BOYS" ? "info" : property.gender === "GIRLS" ? "danger" : "default"}>
                {property.gender === "BOYS" ? "Boys" : "Girls"}
              </Badge>
              <Badge>{property.type === "CO_LIVING" ? "Co-Living" : property.type}</Badge>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{property.name}</h1>
            <div className="mt-2 flex items-center gap-4">
              <div className="flex items-center gap-1">
                <StarRating rating={property.avgRating} />
                <span className="text-sm font-medium ml-1">{property.avgRating.toFixed(1)}</span>
                <span className="text-sm text-gray-500">({property.totalReviews} reviews)</span>
              </div>
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <MapPin className="h-4 w-4" />
                {property.area.name}, Coimbatore
              </div>
            </div>
            {property.college && (
              <p className="mt-1 text-sm text-blue-600">
                {property.distanceFromCollege ? `${property.distanceFromCollege} km from ` : "Near "}
                {property.college.name}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <h2 className="text-lg font-semibold mb-2">About</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{property.description}</p>
          </div>

          {/* Amenities */}
          <div>
            <h2 className="text-lg font-semibold mb-3">Amenities</h2>
            <div className="flex flex-wrap gap-2">
              {property.amenities.map((a) => (
                <div key={a.amenityId} className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700">
                  {amenityIcons[a.amenity.name] ?? <span className="h-4 w-4" />}
                  {a.amenity.name}
                </div>
              ))}
            </div>
          </div>

          {/* Rooms */}
          <div>
            <h2 className="text-lg font-semibold mb-3">Available Rooms</h2>
            {property.rooms.length === 0 ? (
              <p className="text-sm text-gray-400 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 p-6 text-center">No rooms added yet</p>
            ) : (
              <div className="space-y-3">
                {property.rooms.map((room) => (
                  <div key={room.id} className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div>
                      <p className="font-medium">Room {room.roomNumber} – {room.type} Sharing</p>
                      <div className="mt-1 flex gap-2 text-xs text-gray-500">
                        <span className={room.availableBeds > 0 ? "text-green-600 font-medium" : "text-red-500"}>
                          {room.availableBeds > 0 ? `${room.availableBeds}/${room.totalBeds} beds free` : "Full"}
                        </span>
                        {room.isAC && <span className="text-blue-500">AC</span>}
                        {room.hasAttachedBath && <span className="text-green-500">Attached Bath</span>}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-blue-600">{formatCurrency(room.pricePerMonth)}<span className="text-xs font-normal text-gray-400">/mo</span></p>
                      <p className="text-xs text-gray-400">Deposit: {formatCurrency(room.securityDeposit)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reviews */}
          <div>
            <h2 className="text-lg font-semibold mb-3">Student Reviews</h2>
            {property.reviews.length > 0 && (
              <div className="space-y-4 mb-4">
                {property.reviews.map((r) => (
                  <div key={r.id} className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold text-sm flex-shrink-0">
                        {r.user.studentProfile?.name?.[0] ?? "S"}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm">{r.user.studentProfile?.name ?? "Student"}</p>
                          <StarRating rating={r.overallRating} size="sm" />
                        </div>
                        {r.comment && <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{r.comment}</p>}
                        <p className="mt-1 text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString("en-IN")}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <ReviewForm propertyId={property.id} />
          </div>

          {/* Owner Contact */}
          <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
            <h2 className="font-semibold mb-2">Owner</h2>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 font-bold">
                {property.owner.name[0]}
              </div>
              <div>
                <p className="font-medium text-sm">{property.owner.name}</p>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Phone className="h-3.5 w-3.5" />
                  {property.owner.phone}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Widget */}
        <div className="lg:col-span-1">
          <BookingWidget property={property} />
        </div>
      </div>
    </div>
  );
}
