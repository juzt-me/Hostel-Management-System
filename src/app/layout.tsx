import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { ThemeProvider } from "@/context/ThemeContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ChatWidget from "@/components/chat/ChatWidget";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Smart Stay Coimbatore – Find Hostels & PGs Near Your College",
  description: "Discover and book the best hostels and PG accommodations near PSG, CIT, KCT and more colleges in Coimbatore.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = { themeColor: "#2563eb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="">
      <body className={`${inter.variable} font-sans bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 antialiased`}>
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <Navbar />
                <main className="min-h-screen">{children}</main>
                <Footer />
                <ChatWidget />
                <Toaster
                  position="top-right"
                  toastOptions={{
                    className: "!rounded-xl !shadow-lg !font-medium",
                    success: { className: "!bg-green-50 !text-green-800 !border !border-green-200" },
                    error: { className: "!bg-red-50 !text-red-800 !border !border-red-200" },
                  }}
                />
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
