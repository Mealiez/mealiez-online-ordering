"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  UtensilsCrossed, 
  ShoppingBag, 
  User, 
  Wallet, 
  History, 
  Calendar, 
  LayoutDashboard,
  Menu, 
  X,
  LogOut,
  ChevronRight
} from "lucide-react";
import { getClientUser, signOut, type AuthUser } from "@/lib/auth/client-session";

export default function ConsumerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [cartCount, setCartCount] = useState(0);

  // Load user profile & cart count
  useEffect(() => {
    async function loadData() {
      try {
        const currentUser = await getClientUser();
        setUser(currentUser);
      } catch (err) {
        console.error("Auth error:", err);
      }
    }
    loadData();

    // Setup cart listener
    const updateCartCount = () => {
      try {
        const stored = localStorage.getItem("mealiez_cart");
        if (stored) {
          const cart = JSON.parse(stored);
          const count = cart.items?.reduce((acc: number, item: any) => acc + item.qty, 0) || 0;
          setCartCount(count);
        } else {
          setCartCount(0);
        }
      } catch (e) {
        setCartCount(0);
      }
    };

    updateCartCount();
    window.addEventListener("storage", updateCartCount);
    window.addEventListener("mealiez_cart_updated", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("mealiez_cart_updated", updateCartCount);
    };
  }, [pathname]);

  const navItems = [
    { name: "Marketplace", href: "/marketplace", icon: UtensilsCrossed },
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Subscriptions", href: "/subscriptions", icon: Calendar },
    { name: "Orders", href: "/orders", icon: History },
    { name: "Wallet", href: "/wallet", icon: Wallet },
    { name: "Account", href: "/account", icon: User },
  ];

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-gray-200/80 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/marketplace" className="flex items-center gap-2.5 group">
            <div className="p-2 rounded-xl bg-blue-600 dark:bg-blue-500 text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-all">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
              Mealiez
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                    active
                      ? "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 shadow-sm"
                      : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800/60"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Action Buttons (Cart, Profile, SignOut) */}
          <div className="flex items-center gap-3">
            {/* Cart Icon */}
            <Link
              href="/cart"
              className="relative p-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Profile Initials/Avatar */}
            <Link
              href="/account"
              className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-gray-200 dark:border-gray-800"
            >
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.full_name}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-blue-500/20"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-xs shadow-inner">
                  {user?.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
                </div>
              )}
              <div className="hidden lg:block text-left">
                <p className="text-xs font-semibold leading-tight text-gray-900 dark:text-gray-100">
                  {user?.full_name || "Guest User"}
                </p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">Consumer</p>
              </div>
            </Link>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-gray-900/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="absolute top-16 right-4 left-4 p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* User Profile Summary */}
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-gray-800">
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.full_name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/20"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-sm">
                  {user?.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
                </div>
              )}
              <div>
                <p className="font-bold text-gray-900 dark:text-gray-100">{user?.full_name || "Guest User"}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email || "Signed in as guest"}</p>
              </div>
            </div>

            {/* Nav items */}
            <div className="flex flex-col gap-1.5">
              {navItems.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-4 py-3 rounded-xl text-sm font-medium transition-all flex items-center justify-between ${
                      active
                        ? "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                        : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800/40"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-4 h-4" />
                      {item.name}
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-55" />
                  </Link>
                );
              })}
            </div>

            {/* Sign Out */}
            {user && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleSignOut();
                }}
                className="mt-2 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-3 border border-red-100 dark:border-red-950/50"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200/80 dark:border-gray-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} Mealiez. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
            <Link href="/marketplace" className="hover:underline hover:text-blue-500 transition-colors">Marketplace</Link>
            <Link href="/dashboard" className="hover:underline hover:text-blue-500 transition-colors">Dashboard</Link>
            <Link href="/subscriptions" className="hover:underline hover:text-blue-500 transition-colors">Subscriptions</Link>
            <Link href="/account" className="hover:underline hover:text-blue-500 transition-colors">Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}