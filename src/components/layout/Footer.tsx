import Link from "next/link";
import { Building2, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2 font-bold text-blue-600 text-xl mb-3">
              <Building2 className="h-6 w-6" />
              Smart Stay
            </Link>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Coimbatore&apos;s #1 platform for student accommodation. Find the perfect hostel or PG near your college.
            </p>
          </div>

          <div>
            <h3 className="mb-3 font-semibold text-gray-800 dark:text-gray-200">Quick Links</h3>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li><Link href="/properties" className="hover:text-blue-600">Browse Properties</Link></li>
              <li><Link href="/properties?type=HOSTEL" className="hover:text-blue-600">Hostels</Link></li>
              <li><Link href="/properties?type=PG" className="hover:text-blue-600">PG Accommodations</Link></li>
              <li><Link href="/roommate" className="hover:text-blue-600">Find Roommate</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-semibold text-gray-800 dark:text-gray-200">Popular Areas</h3>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              {["Peelamedu", "Saravanampatti", "Gandhipuram", "RS Puram", "Singanallur"].map((area) => (
                <li key={area}><Link href={`/properties?area=${area}`} className="hover:text-blue-600">{area}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-semibold text-gray-800 dark:text-gray-200">Contact</h3>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Coimbatore, Tamil Nadu</li>
              <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> hello@smartstay.in</li>
              <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> +91 98765 43210</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-200 pt-6 text-center text-sm text-gray-400 dark:border-gray-700">
          © {new Date().getFullYear()} Smart Stay Coimbatore. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
