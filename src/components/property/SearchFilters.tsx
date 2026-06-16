"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Button from "@/components/ui/Button";

const AREAS = ["Peelamedu", "Saravanampatti", "Gandhipuram", "RS Puram", "Saibaba Colony", "Singanallur", "Ganapathy", "Ukkadam", "Sundarapuram"];
const COLLEGES = ["PSG College of Technology", "Coimbatore Institute of Technology", "Kumaraguru College of Technology", "Sri Krishna College", "Amrita Vishwa Vidyapeetham", "Karunya University"];

export default function SearchFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: params.get("search") ?? "",
    type: params.get("type") ?? "",
    gender: params.get("gender") ?? "",
    area: params.get("area") ?? "",
    college: params.get("college") ?? "",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    sortBy: params.get("sortBy") ?? "newest",
    isAC: params.get("isAC") ?? "",
  });

  const apply = () => {
    const q = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) q.set(k, v); });
    router.push(`/properties?${q.toString()}`);
  };

  const clear = () => {
    setFilters({ search: "", type: "", gender: "", area: "", college: "", minPrice: "", maxPrice: "", sortBy: "newest", isAC: "" });
    router.push("/properties");
  };

  const set = (key: string, val: string) => setFilters((f) => ({ ...f, [key]: val }));

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={filters.search}
            onChange={(e) => set("search", e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && apply()}
            placeholder="Search hostels, PGs, areas..."
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
          />
        </div>
        <Button onClick={apply}>Search</Button>
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
          <SlidersHorizontal className="h-4 w-4 mr-1" />Filters
        </Button>
        {Object.values(filters).some((v) => v && v !== "newest") && (
          <Button variant="ghost" onClick={clear}><X className="h-4 w-4" /></Button>
        )}
      </div>

      {showFilters && (
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <select value={filters.type} onChange={(e) => set("type", e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700">
            <option value="">All Types</option>
            <option value="HOSTEL">Hostel</option>
            <option value="PG">PG</option>
          </select>

          <select value={filters.gender} onChange={(e) => set("gender", e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700">
            <option value="">All Genders</option>
            <option value="BOYS">Boys</option>
            <option value="GIRLS">Girls</option>
          </select>

          <select value={filters.area} onChange={(e) => set("area", e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700">
            <option value="">All Areas</option>
            {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>

          <select value={filters.college} onChange={(e) => set("college", e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700">
            <option value="">Near Any College</option>
            {COLLEGES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          <select value={filters.minPrice} onChange={(e) => set("minPrice", e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700">
            <option value="">Min Price</option>
            <option value="3000">₹3,000</option>
            <option value="5000">₹5,000</option>
            <option value="8000">₹8,000</option>
            <option value="12000">₹12,000</option>
          </select>

          <select value={filters.maxPrice} onChange={(e) => set("maxPrice", e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700">
            <option value="">Max Price</option>
            <option value="5000">₹5,000</option>
            <option value="8000">₹8,000</option>
            <option value="12000">₹12,000</option>
            <option value="20000">₹20,000</option>
          </select>

          <select value={filters.sortBy} onChange={(e) => set("sortBy", e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700">
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="popular">Most Popular</option>
          </select>

          <select value={filters.isAC} onChange={(e) => set("isAC", e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700">
            <option value="">AC / Non-AC</option>
            <option value="true">AC Only</option>
            <option value="false">Non-AC Only</option>
          </select>

          <Button onClick={apply} className="md:col-span-2">Apply Filters</Button>
        </div>
      )}
    </div>
  );
}
