import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { verifyAccessToken } from "@/lib/jwt";
import { getOrCreateCart } from "@/services/cart.service";
import { formatCurrency } from "@/utils/helpers";
import { Card, CardBody } from "@/components/ui/Card";
import RemoveCartItem from "./RemoveCartItem";
import { ShoppingCart } from "lucide-react";

export default async function CartPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  const { userId } = verifyAccessToken(token);
  const cart = await getOrCreateCart(userId);

  if (!cart.items.length) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <ShoppingCart className="h-16 w-16 text-gray-300" />
        <h2 className="text-xl font-semibold text-gray-500">Your cart is empty</h2>
        <Link href="/properties" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
          Browse Properties
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">My Cart ({cart.items.length})</h1>
      <div className="space-y-4">
        {cart.items.map((item) => (
          <Card key={item.id}>
            <CardBody>
              <div className="flex gap-4">
                <div className="relative h-20 w-24 flex-shrink-0 overflow-hidden rounded-lg">
                  <Image
                    src={item.property.images[0] ?? "/placeholder-property.jpg"}
                    alt={item.property.name}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </div>
                <div className="flex-1">
                  <Link href={`/properties/${item.propertyId}`} className="font-semibold hover:text-blue-600 transition-colors">
                    {item.property.name}
                  </Link>
                  <p className="text-sm text-gray-500">{item.property.area.name}, Coimbatore</p>
                  <p className="text-sm text-gray-500">{item.durationMonths} month(s)</p>
                  {item.checkInDate && (
                    <p className="text-sm text-gray-500">Check-in: {new Date(item.checkInDate).toLocaleDateString("en-IN")}</p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <RemoveCartItem cartItemId={item.id} />
                  <Link href={`/properties/${item.propertyId}`} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700">
                    Book Now
                  </Link>
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
