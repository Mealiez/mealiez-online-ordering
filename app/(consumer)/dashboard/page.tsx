"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  LayoutDashboard, 
  Wallet, 
  CalendarDays, 
  ShoppingBag, 
  User,
  ArrowRight,
  TrendingUp,
  UtensilsCrossed,
  CheckCircle2,
  Calendar,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getClientUser, type AuthUser } from "@/lib/auth/client-session";
import { createClient } from "@/lib/supabase/client";

// Safe import of recharts
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from "recharts";

export default function ConsumerDashboardPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [walletBalance, setWalletBalance] = useState(0.00);
  const [activePlan, setActivePlan] = useState<any>(null);
  const [totalOrders, setTotalOrders] = useState(0);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [todayMeal, setTodayMeal] = useState<{ status: string; type: string }>({ status: "active", type: "veg" });

  useEffect(() => {
    async function loadDashboardData() {
      const currentUser = await getClientUser();
      setUser(currentUser);

      // 1. Load wallet balance
      const cachedBalance = localStorage.getItem("mealiez_wallet_balance");
      setWalletBalance(cachedBalance ? Number(cachedBalance) : 250.00);

      // 2. Load active subscription
      const storedSubs = localStorage.getItem("mealiez_mock_subscriptions");
      if (storedSubs) {
        try {
          const subs = JSON.parse(storedSubs);
          const active = subs.find((s: any) => s.status === "active");
          if (active) setActivePlan(active);
        } catch (e) {}
      } else {
        setActivePlan({
          planName: "Weekly North Indian Deluxe Meal Plan",
          tenantName: "Dilli Rasoi Mess",
          endsAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString()
        });
      }

      // 3. Load orders count & recent orders
      const storedOrders = localStorage.getItem("mealiez_mock_orders");
      if (storedOrders) {
        try {
          const orders = JSON.parse(storedOrders);
          setTotalOrders(orders.length);
          setRecentOrders(orders.slice(0, 3));
        } catch (e) {}
      } else {
        setTotalOrders(1);
        setRecentOrders([
          {
            id: "ord_init123",
            tenantName: "Dilli Rasoi Mess",
            status: "delivered",
            total: 215.00,
            placedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleDateString()
          }
        ]);
      }

      // 4. Load today's skipped calendar data
      const currentMonth = new Date().getMonth();
      const storedConfig = localStorage.getItem(`mealiez_skipped_days_${currentMonth}`);
      if (storedConfig) {
        try {
          const parsed = JSON.parse(storedConfig);
          const todayDay = new Date().getDate();
          const skipped = parsed.skipped?.includes(todayDay);
          const pref = parsed.preferences?.[todayDay] || "veg";
          setTodayMeal({
            status: skipped ? "skipped" : "active",
            type: pref
          });
        } catch (e) {}
      }
    }

    loadDashboardData();
  }, []);

  // Mock data for weekly analytics
  const analyticsData = [
    { name: "Mon", Meals: 1, Calories: 650 },
    { name: "Tue", Meals: 2, Calories: 1200 },
    { name: "Wed", Meals: 1, Calories: 700 },
    { name: "Thu", Meals: todayMeal.status === "skipped" ? 0 : 1, Calories: todayMeal.status === "skipped" ? 0 : 650 },
    { name: "Fri", Meals: 1, Calories: 680 },
    { name: "Sat", Meals: 1, Calories: 720 },
    { name: "Sun", Meals: 0, Calories: 0 }
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-56 h-56 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute left-1/4 bottom-0 w-36 h-36 bg-blue-400/20 rounded-full blur-xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Welcome Back, {user?.full_name ? user.full_name.split(" ")[0] : "Guest User"}!
            </h1>
            <p className="text-white/80 text-sm mt-1.5 leading-relaxed max-w-xl">
              Track your daily subscription meal deliveries, update skip schedules, and order customized dishes.
            </p>
          </div>
          <Link href="/marketplace">
            <Button className="bg-white hover:bg-white/95 text-indigo-950 font-bold px-6 shadow-md shrink-0">
              <UtensilsCrossed className="w-4 h-4 mr-2" /> Find Food Today
            </Button>
          </Link>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Today's Meal status */}
        <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
          <CardContent className="p-6 space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Today's Meal</span>
              <Badge variant={todayMeal.status === "active" ? "default" : "destructive"}>
                {todayMeal.status.toUpperCase()}
              </Badge>
            </div>
            <div>
              <p className="font-extrabold text-lg text-gray-900 dark:text-gray-100">
                {todayMeal.status === "active" ? (
                  todayMeal.type === "veg" ? "🟢 Pure Vegetarian Thali" : "🔴 Non-Vegetarian Thali"
                ) : (
                  "❌ Skipped Delivery"
                )}
              </p>
              <p className="text-[10px] text-gray-500 mt-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Manage via Calendar tab
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Subscription details */}
        <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
          <CardContent className="p-6 space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active Plan</span>
              <CalendarDays className="w-4.5 h-4.5 text-blue-500" />
            </div>
            <div>
              <p className="font-extrabold text-base text-gray-900 dark:text-gray-100 truncate">
                {activePlan ? activePlan.planName : "No Active Plans"}
              </p>
              <p className="text-[10px] text-gray-500 mt-1 truncate">
                {activePlan ? `Expires: ${activePlan.endsAt}` : "Sign up in marketplace"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Wallet balance */}
        <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
          <CardContent className="p-6 space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Wallet Balance</span>
              <Wallet className="w-4.5 h-4.5 text-indigo-500" />
            </div>
            <div>
              <p className="font-extrabold text-2xl text-gray-900 dark:text-gray-100">
                ₹{walletBalance.toFixed(2)}
              </p>
              <Link href="/wallet" className="text-[10px] text-blue-500 hover:underline font-bold mt-1 block">
                Top Up Balance →
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Cart/Orders counter */}
        <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
          <CardContent className="p-6 space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Orders</span>
              <ShoppingBag className="w-4.5 h-4.5 text-orange-500" />
            </div>
            <div>
              <p className="font-extrabold text-2xl text-gray-900 dark:text-gray-100">
                {totalOrders} Orders
              </p>
              <Link href="/orders" className="text-[10px] text-blue-500 hover:underline font-bold mt-1 block">
                View History →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Chart & Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Weekly Calories/Meals Chart */}
        <Card className="lg:col-span-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
          <CardHeader className="pb-3">
            <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" /> Weekly Food Analytics
            </h3>
            <p className="text-xs text-gray-500">Estimated calorie consumption per day from subscription meals.</p>
          </CardHeader>
          <CardContent className="p-4 h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1F2937", borderRadius: "12px", border: "none", color: "#FFF" }} 
                  itemStyle={{ color: "#FFF" }}
                />
                <Bar dataKey="Calories" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Quick Links & Shortcuts */}
        <div className="space-y-6">
          <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
            <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800/80">
              <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">Quick Shortcuts</h3>
            </CardHeader>
            <CardContent className="p-5 flex flex-col gap-2.5">
              <Link href="/subscriptions" className="flex items-center justify-between p-3.5 rounded-xl border dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950 transition font-semibold text-sm">
                <span>📅 Customize Delivery Dates</span>
                <ArrowRight className="w-4 h-4 text-blue-500" />
              </Link>
              <Link href="/wallet" className="flex items-center justify-between p-3.5 rounded-xl border dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950 transition font-semibold text-sm">
                <span>💳 Add Money to Wallet</span>
                <ArrowRight className="w-4 h-4 text-blue-500" />
              </Link>
              <Link href="/account" className="flex items-center justify-between p-3.5 rounded-xl border dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950 transition font-semibold text-sm">
                <span>👤 Set Delivery Address</span>
                <ArrowRight className="w-4 h-4 text-blue-500" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Orders log */}
      <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
        <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800/80 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div>
            <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">Recent Transactions</h3>
            <p className="text-xs text-gray-500">List of your latest transactions and order states.</p>
          </div>
          <Link href="/orders">
            <Button variant="outline" size="sm" className="font-semibold">View All Orders</Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {recentOrders.length === 0 ? (
            <p className="p-6 text-center text-sm text-gray-500">No orders recorded yet.</p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {recentOrders.map((ord: any, idx: number) => (
                <div key={idx} className="p-4 sm:p-5 flex justify-between items-center gap-4 hover:bg-gray-50/50 dark:hover:bg-gray-800/10 transition">
                  <div>
                    <p className="font-bold text-sm text-gray-900 dark:text-gray-100">{ord.tenantName}</p>
                    <p className="text-[10px] text-gray-500 mt-1">Placed on {ord.placedAt} • ID: {ord.id}</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-extrabold text-sm text-gray-900 dark:text-white">₹{Number(ord.total).toFixed(2)}</span>
                    <Badge variant="outline" className="text-[10px] font-bold px-2 py-0.5 border-green-200 bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400">
                      {ord.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}