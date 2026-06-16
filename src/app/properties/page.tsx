import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getProperties } from "@/services/property.service";
import PropertyCard from "@/components/property/PropertyCard";
import SearchFilters from "@/components/property/SearchFilters";
import { PropertyCardSkeleton } from "@/components/ui/Skeleton";
import { PropertyFilters } from "@/types";

interface PageProps {
  searchParams: Promise<Record<string, string>>;
}

async function PropertyGrid({ filters }: { filters: PropertyFilters }) {
  const { properties, total, totalPages, page } = await getProperties(filters);

  if (!properties.length) {
    return (
      <div className="py-16 text-center text-gray-500">
        <p className="text-lg font-medium">No properties found</p>
        <p className="text-sm mt-1">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <>
      <p className="mb-4 text-sm text-gray-500">{total} properties found</p>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {properties.map((p) => (
          <PropertyCard key={p.id} property={{ ...p, amenities: p.amenities.map((a) => a.amenity) }} />
        ))}
      </div>
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <a key={p} href={`?page=${p}`} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${p === page ? "bg-blue-600 text-white" : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"}`}>
              {p}
            </a>
          ))}
        </div>
      )}
    </>
  );
}

export default async function PropertiesPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const filters: PropertyFilters = {
    search: sp.search,
    type: sp.type as PropertyFilters["type"],
    gender: sp.gender as PropertyFilters["gender"],
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    sortBy: sp.sortBy as PropertyFilters["sortBy"],
    page: sp.page ? Number(sp.page) : 1,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100">
        Hostels &amp; PGs in Coimbatore
      </h1>
      <div className="mb-6">
        <SearchFilters />
      </div>
      <Suspense fallback={
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
        </div>
      }>
        <PropertyGrid filters={filters} />
      </Suspense>
    </div>
  );
}
