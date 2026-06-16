"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { logoutAction } from "@/actions/auth.actions";
import { Sun, Moon, ShoppingCart, Heart, Bell, User, Menu, X, Building2 } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { count: cartCount } = useCart();
  const { count: wishCount } = useWishlist();
  const [menuOpen, setMenuOpen] = useState(false);

  const dashboardLink =
    user?.role === "ADMIN" ? "/admin/dashboard"
    : user?.role === "OWNER" ? "/owner/dashboard"
    : "/dashboard";

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md dark:border-gray-700 dark:bg-gray-900/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-blue-600 text-xl">
          <Building2 className="h-6 w-6" />
          Smart Stay
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600 dark:text-gray-300">
          <Link href="/properties" className="hover:text-blue-600 transition-colors">Browse</Link>
          <Link href="/properties?type=HOSTEL" className="hover:text-blue-600 transition-colors">Hostels</Link>
          <Link href="/properties?type=PG" className="hover:text-blue-600 transition-colors">PGs</Link>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {user && (
            <>
              <Link href="/wishlist" className="relative rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
                <Heart className="h-5 w-5" />
                {wishCount > 0 && <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">{wishCount}</span>}
              </Link>
              <Link href="/cart" className="relative rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-[10px] text-white">{cartCount}</span>}
              </Link>
            </>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <Link href={dashboardLink} className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <form action={logoutAction}>
                <button type="submit" className="rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
                  Logout
                </button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">Login</Link>
              <Link href="/signup" className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">Sign Up</Link>
            </div>
          )}

          <button className="md:hidden rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-900">
          <div className="flex flex-col gap-3 text-sm">
            <Link href="/properties" onClick={() => setMenuOpen(false)}>Browse All</Link>
            <Link href="/properties?type=HOSTEL" onClick={() => setMenuOpen(false)}>Hostels</Link>
            <Link href="/properties?type=PG" onClick={() => setMenuOpen(false)}>PGs</Link>
          </div>
        </div>
      )}
    </nav>
  );
}
