import Link from "next/link";
import Image from "next/image";
import { Search, Star, Shield, MapPin, ArrowRight, Wifi, UtensilsCrossed, Wind, Users, Building2, TrendingUp } from "lucide-react";
import { prisma } from "@/lib/prisma";
import PropertyCard from "@/components/property/PropertyCard";

async function getFeatured() {
  return prisma.property.findMany({
    where: { isApproved: true, isActive: true },
    include: {
      area: true, college: true,
      rooms: { take: 1, orderBy: { pricePerMonth: "asc" } },
      amenities: { include: { amenity: true } },
    },
    orderBy: { avgRating: "desc" },
    take: 6,
  });
}

const AREAS = [
  { name: "Peelamedu", img: "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=400&q=70", count: "80+ PGs" },
  { name: "Saravanampatti", img: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&q=70", count: "60+ PGs" },
  { name: "Gandhipuram", img: "https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?w=400&q=70", count: "50+ PGs" },
  { name: "RS Puram", img: "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=400&q=70", count: "45+ PGs" },
  { name: "Singanallur", img: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400&q=70", count: "40+ PGs" },
  { name: "Saibaba Colony", img: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&q=70", count: "35+ PGs" },
  { name: "Ganapathy", img: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&q=70", count: "30+ PGs" },
  { name: "Ukkadam", img: "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=400&q=70", count: "25+ PGs" },
];

const COLLEGES = [
  { name: "PSG Tech", full: "PSG College of Technology", color: "bg-blue-100 text-blue-700", img: "https://images.unsplash.com/photo-1562774053-701939374585?w=200&q=70" },
  { name: "CIT", full: "Coimbatore Institute of Tech", color: "bg-green-100 text-green-700", img: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=200&q=70" },
  { name: "KCT", full: "Kumaraguru College of Tech", color: "bg-purple-100 text-purple-700", img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=200&q=70" },
  { name: "Sri Krishna", full: "Sri Krishna College", color: "bg-orange-100 text-orange-700", img: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=200&q=70" },
  { name: "Amrita", full: "Amrita Vishwa Vidyapeetham", color: "bg-red-100 text-red-700", img: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=200&q=70" },
  { name: "Karunya", full: "Karunya University", color: "bg-teal-100 text-teal-700", img: "https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=200&q=70" },
];

const AMENITIES = [
  { icon: <Wifi className="h-6 w-6" />, label: "High-Speed WiFi", color: "text-blue-500 bg-blue-50 dark:bg-blue-900/20" },
  { icon: <UtensilsCrossed className="h-6 w-6" />, label: "Food Included", color: "text-green-500 bg-green-50 dark:bg-green-900/20" },
  { icon: <Wind className="h-6 w-6" />, label: "AC Rooms", color: "text-cyan-500 bg-cyan-50 dark:bg-cyan-900/20" },
  { icon: <Shield className="h-6 w-6" />, label: "24/7 Security", color: "text-purple-500 bg-purple-50 dark:bg-purple-900/20" },
];

export default async function HomePage() {
  const featured = await getFeatured();

  return (
    <div className="bg-white dark:bg-gray-950">

      {/* ── HERO ── */}
      <section className="relative min-h-[92vh] overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1920&q=85"
          alt="Smart Stay hero"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-gray-900/70 to-transparent" />

        <div className="relative mx-auto flex min-h-[92vh] max-w-7xl items-center px-4 py-20">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-600/20 px-4 py-2 text-sm font-medium text-blue-300 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
              #1 Student Accommodation Platform in Coimbatore
            </div>

            <h1 className="mb-6 text-5xl font-bold leading-tight text-white md:text-6xl lg:text-7xl">
              Find Your<br />
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Perfect Stay
              </span><br />
              in Coimbatore
            </h1>

            <p className="mb-10 text-xl text-gray-300">
              Discover verified hostels & PGs near PSG, CIT, KCT and more. Book instantly with secure payments.
            </p>

            {/* Search bar */}
            <div className="mb-8 overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
              <div className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30">
                  <Search className="h-5 w-5 text-blue-600" />
                </div>
                <input
                  placeholder="Search by area, college or hostel name..."
                  className="flex-1 bg-transparent text-gray-800 placeholder-gray-400 focus:outline-none dark:text-gray-200 dark:placeholder-gray-500"
                />
                <Link
                  href="/properties"
                  className="rounded-xl bg-blue-600 px-6 py-2.5 font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  Search
                </Link>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-gray-100 px-4 py-3 dark:border-gray-700">
                {["Near PSG", "Girls Hostel", "Under ₹5000", "WiFi + Food", "AC Rooms", "Near CIT"].map((tag) => (
                  <Link key={tag} href={`/properties?search=${encodeURIComponent(tag)}`}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-blue-50 hover:text-blue-600 dark:bg-gray-700 dark:text-gray-300 transition-colors">
                    {tag}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-300">
              <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> 4.8/5 avg rating</span>
              <span className="flex items-center gap-1.5"><Shield className="h-4 w-4 text-green-400" /> Verified listings</span>
              <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-blue-400" /> 10,000+ students</span>
            </div>
          </div>
        </div>

        {/* Floating stats card */}
        <div className="absolute bottom-8 right-8 hidden rounded-2xl bg-white/10 p-5 backdrop-blur-md lg:block">
          <div className="grid grid-cols-3 gap-6 text-center text-white">
            {[{ v: "500+", l: "Properties" }, { v: "14", l: "Areas" }, { v: "6", l: "Colleges" }].map((s) => (
              <div key={s.l}>
                <p className="text-2xl font-bold">{s.v}</p>
                <p className="text-xs text-gray-300">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AMENITY HIGHLIGHTS ── */}
      <section className="border-b border-gray-100 bg-white py-10 dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {AMENITIES.map((a) => (
              <div key={a.label} className="flex items-center gap-3 rounded-xl p-4">
                <div className={`rounded-xl p-3 ${a.color}`}>{a.icon}</div>
                <span className="font-medium text-gray-700 dark:text-gray-300">{a.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BROWSE BY AREA ── */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-blue-600">Explore Areas</p>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Browse by Locality</h2>
            </div>
            <Link href="/properties" className="flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {AREAS.map((area) => (
              <Link key={area.name} href={`/properties?area=${encodeURIComponent(area.name)}`}
                className="group relative overflow-hidden rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300">
                <div className="relative h-40">
                  <Image src={area.img} alt={area.name} fill className="object-cover transition-transform duration-500 group-hover:scale-110" sizes="(max-width:768px) 50vw, 25vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/30 to-transparent" />
                  <div className="absolute bottom-0 p-3 text-white">
                    <div className="flex items-center gap-1 mb-0.5">
                      <MapPin className="h-3 w-3" />
                      <p className="text-sm font-bold">{area.name}</p>
                    </div>
                    <p className="text-xs text-gray-300">{area.count}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── NEAR YOUR COLLEGE ── */}
      <section className="bg-gray-50 py-16 dark:bg-gray-900">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-10 text-center">
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-blue-600">College Proximity</p>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Find Near Your College</h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Hostels & PGs within walking distance</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {COLLEGES.map((c) => (
              <Link key={c.name} href={`/properties?college=${encodeURIComponent(c.full)}`}
                className="group overflow-hidden rounded-2xl bg-white shadow-sm hover:shadow-lg transition-all dark:bg-gray-800">
                <div className="relative h-28 overflow-hidden">
                  <Image src={c.img} alt={c.full} fill className="object-cover transition-transform duration-500 group-hover:scale-110" sizes="(max-width:768px) 50vw, 17vw" />
                  <div className="absolute inset-0 bg-black/20" />
                </div>
                <div className="p-3 text-center">
                  <p className="font-bold text-gray-900 dark:text-white text-sm">{c.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight mt-0.5">{c.full}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PROPERTIES ── */}
      {featured.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-blue-600">Top Picks</p>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Highest Rated Properties</h2>
              </div>
              <Link href="/properties?sortBy=rating" className="flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((p) => (
                <PropertyCard key={p.id} property={{ ...p, amenities: p.amenities.map((a) => a.amenity) }} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── HOW IT WORKS ── */}
      <section className="bg-gray-50 py-16 dark:bg-gray-900">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-12 text-center">
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-blue-600">Simple Process</p>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Book in 4 Easy Steps</h2>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {[
              { step: "01", title: "Search", desc: "Browse properties by area, college, budget and amenities.", icon: <Search className="h-6 w-6" /> },
              { step: "02", title: "Compare", desc: "Compare properties, read reviews and check ratings.", icon: <Star className="h-6 w-6" /> },
              { step: "03", title: "Book", desc: "Select your room, choose check-in date and duration.", icon: <Building2 className="h-6 w-6" /> },
              { step: "04", title: "Pay & Move In", desc: "Pay securely via Razorpay. Booking confirmed instantly.", icon: <TrendingUp className="h-6 w-6" /> },
            ].map((s, i) => (
              <div key={s.step} className="relative text-center">
                {i < 3 && <div className="absolute left-1/2 top-8 hidden h-0.5 w-full bg-blue-100 dark:bg-blue-900 md:block" />}
                <div className="relative mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/30">
                  {s.icon}
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white dark:bg-white dark:text-gray-900">{s.step}</span>
                </div>
                <h3 className="mb-2 text-lg font-bold text-gray-900 dark:text-white">{s.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY SMART STAY ── */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700">
            <div className="grid grid-cols-1 gap-0 lg:grid-cols-2">
              <div className="p-10 text-white lg:p-16">
                <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-200">Why Choose Us</p>
                <h2 className="mb-6 text-3xl font-bold leading-tight">The Smartest Way to Find Student Accommodation</h2>
                <div className="space-y-4">
                  {[
                    { title: "AI-Powered Recommendations", desc: "Our AI suggests the best matches based on your budget, college and preferences." },
                    { title: "100% Verified Listings", desc: "Every property is physically verified by our team before listing." },
                    { title: "Secure Instant Booking", desc: "Book and pay via Razorpay with UPI, cards or netbanking — confirmed instantly." },
                    { title: "Roommate Matching", desc: "Find a compatible roommate based on study schedule, food preferences and more." },
                  ].map((f) => (
                    <div key={f.title} className="flex gap-3">
                      <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-white/20">
                        <span className="text-xs font-bold">✓</span>
                      </div>
                      <div>
                        <p className="font-semibold">{f.title}</p>
                        <p className="text-sm text-blue-100">{f.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 flex gap-4">
                  <Link href="/properties" className="rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 hover:bg-blue-50 transition-colors">
                    Browse Properties
                  </Link>
                  <Link href="/signup" className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 font-semibold text-white hover:bg-white/20 transition-colors">
                    Sign Up Free
                  </Link>
                </div>
              </div>
              <div className="relative hidden lg:block">
                <Image
                  src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80"
                  alt="Smart Stay features"
                  fill
                  className="object-cover"
                  sizes="50vw"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── OWNER CTA ── */}
      <section className="bg-gray-50 py-16 dark:bg-gray-900">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div className="overflow-hidden rounded-3xl bg-gray-900 dark:bg-gray-800">
            <div className="relative p-10 lg:p-16">
              <div className="absolute inset-0 opacity-10">
                <Image src="https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=1200&q=60" alt="" fill className="object-cover" />
              </div>
              <div className="relative">
                <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-400">For Property Owners</p>
                <h2 className="mb-4 text-3xl font-bold text-white">List Your Property for Free</h2>
                <p className="mb-8 text-gray-300">Reach 10,000+ students looking for accommodation near their college. Get bookings directly with zero commission.</p>
                <Link href="/signup?role=OWNER" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-4 font-semibold text-white hover:bg-blue-700 transition-colors">
                  Start Listing for Free <ArrowRight className="h-5 w-5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
