"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, ToggleLeft, ToggleRight, AlertCircle, RefreshCw, Play, Pause, Trash2, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getClientUser, type AuthUser } from "@/lib/auth/client-session";
import { createClient } from "@/lib/supabase/client";

interface Subscription {
  id: string;
  planName: string;
  tenantName: string;
  status: string;
  startedAt: string;
  endsAt: string;
  price: number;
}

export default function SubscriptionsPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [skippedDays, setSkippedDays] = useState<number[]>([]);
  const [mealPreference, setMealPreference] = useState<Record<number, "veg" | "non-veg">>({});
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSuccess, setConfigSuccess] = useState(false);

  // Calendar dates details
  const [currentDate, setCurrentDate] = useState(new Date());
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = async () => {
    setLoading(true);
    const currentUser = await getClientUser();
    setUser(currentUser);

    let list: Subscription[] = [];

    // Query active subscriptions from Supabase
    if (currentUser?.id) {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("subscriptions")
          .select("id, status, started_at, ends_at, plans(name, price), tenants(name)")
          .eq("user_id", currentUser.id);

        if (data && data.length > 0) {
          list = data.map((sub: any) => ({
            id: sub.id,
            planName: sub.plans?.name || "Standard Plan",
            tenantName: sub.tenants?.name || "Local Mess",
            status: sub.status,
            startedAt: new Date(sub.started_at).toLocaleDateString(),
            endsAt: sub.ends_at ? new Date(sub.ends_at).toLocaleDateString() : "Ongoing",
            price: Number(sub.plans?.price || 0)
          }));
        }
      } catch (e) {
        console.error("DB subscription fetch failed", e);
      }
    }

    // Load local storage mock fallback
    if (list.length === 0) {
      const stored = localStorage.getItem("mealiez_mock_subscriptions");
      if (stored) {
        try {
          list = JSON.parse(stored);
        } catch (e) {}
      } else {
        // Sample seed plan
        list = [
          {
            id: "sub_demo",
            planName: "Weekly North Indian Deluxe Meal Plan",
            tenantName: "Dilli Rasoi Mess",
            status: "active",
            startedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toLocaleDateString(),
            endsAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString(),
            price: 650.00
          }
        ];
        localStorage.setItem("mealiez_mock_subscriptions", JSON.stringify(list));
      }
    }

    setSubscriptions(list);

    // Load skipped days & preferences
    const storedConfig = localStorage.getItem(`mealiez_skipped_days_${month}`);
    if (storedConfig) {
      try {
        const parsed = JSON.parse(storedConfig);
        setSkippedDays(parsed.skipped || []);
        setMealPreference(parsed.preferences || {});
      } catch (e) {}
    }

    setLoading(false);
  };

  const handleToggleSkipDay = (day: number) => {
    if (skippedDays.includes(day)) {
      setSkippedDays(skippedDays.filter(d => d !== day));
    } else {
      setSkippedDays([...skippedDays, day]);
    }
  };

  const handleTogglePreference = (day: number) => {
    const currentPref = mealPreference[day] || "veg";
    const nextPref = currentPref === "veg" ? "non-veg" : "veg";
    setMealPreference({
      ...mealPreference,
      [day]: nextPref
    });
  };

  const handleSaveConfiguration = () => {
    setSavingConfig(true);
    localStorage.setItem(
      `mealiez_skipped_days_${month}`,
      JSON.stringify({ skipped: skippedDays, preferences: mealPreference })
    );
    setTimeout(() => {
      setSavingConfig(false);
      setConfigSuccess(true);
      setTimeout(() => setConfigSuccess(false), 3000);
    }, 8000);
  };

  const toggleSubscriptionStatus = async (subId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "active" ? "cancelled" : "active";
    
    // Update locally
    const updated = subscriptions.map(sub => {
      if (sub.id === subId) {
        return { ...sub, status: nextStatus };
      }
      return sub;
    });
    setSubscriptions(updated);
    localStorage.setItem("mealiez_mock_subscriptions", JSON.stringify(updated));

    // Update in Supabase if logged in
    if (user?.id) {
      try {
        const supabase = createClient();
        await supabase
          .from("subscriptions")
          .update({ status: nextStatus })
          .eq("id", subId);
      } catch (e) {}
    }
  };

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Meal Memberships</span>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mt-1">My Subscriptions</h1>
        </div>
        <Button variant="outline" size="sm" onClick={loadSubscriptions} disabled={loading} className="min-h-[40px] px-3.5">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {loading ? (
        <div className="py-24 flex justify-center">
          <RefreshCw className="w-10 h-10 animate-spin text-blue-600" />
        </div>
      ) : subscriptions.length === 0 ? (
        <Card className="border-dashed p-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto">
          <Calendar className="w-16 h-16 text-gray-300 dark:text-gray-700 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">No Active Subscriptions</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs mt-2 leading-relaxed">
            You don't have any recurring subscription meal plans. Explore messes near you to sign up for weekly or monthly meals.
          </p>
          <Link href="/marketplace" className="mt-6">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold">Browse Marketplace</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Subscription Plans Card Grid */}
          <div className="lg:col-span-1 space-y-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-blue-500" /> Active Memberships
            </h2>

            {subscriptions.map((sub) => (
              <Card key={sub.id} className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-bl-full pointer-events-none" />
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <Badge variant={sub.status === "active" ? "default" : "secondary"} className="mb-2">
                        {sub.status.toUpperCase()}
                      </Badge>
                      <h3 className="font-bold text-lg leading-tight text-gray-900 dark:text-white">{sub.planName}</h3>
                      <p className="text-xs text-gray-500 mt-1">Mess: {sub.tenantName}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3.5 text-xs border-y py-4 my-2 border-gray-100 dark:border-gray-800/80">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Plan Rate</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">₹{sub.price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Started On</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{sub.startedAt}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Renewal/Ends Date</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{sub.endsAt}</span>
                  </div>
                </CardContent>
                <CardFooter className="p-4 flex gap-2">
                  <Button
                    onClick={() => toggleSubscriptionStatus(sub.id, sub.status)}
                    variant={sub.status === "active" ? "outline" : "default"}
                    className="w-full text-xs font-semibold h-9"
                  >
                    {sub.status === "active" ? (
                      <>
                        <Pause className="w-3.5 h-3.5 mr-1.5" /> Pause Plan
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 mr-1.5" /> Resume Plan
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {/* Interactive Delivery Calendar */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-blue-500" /> Delivery Calendar Scheduler
            </h2>

            <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-5 sm:p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">Customize Deliveries</h3>
                  <p className="text-xs text-gray-500 mt-1">Tap a day to skip delivery. Toggle diet choices day-by-day.</p>
                </div>

                <div className="flex items-center gap-2 border rounded-xl p-1 bg-gray-50 dark:bg-gray-950 text-xs">
                  <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800"><ChevronLeft className="w-4 h-4" /></button>
                  <span className="font-bold px-2">{monthNames[month]} {year}</span>
                  <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>

              {/* Legend keys */}
              <div className="flex flex-wrap gap-4 text-xs font-medium text-gray-500 p-3 bg-gray-50 dark:bg-gray-950 rounded-2xl border dark:border-gray-800">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-blue-100 border border-blue-200 dark:bg-blue-950 dark:border-blue-900 block" /> Active Delivery
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-red-100 border border-red-200 dark:bg-red-950 dark:border-red-900 block animate-pulse" /> Skipped Meal
                </div>
                <div className="flex items-center gap-1.5">
                  <span>🟢 Veg Meal</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>🔴 Non-Veg Meal</span>
                </div>
              </div>

              {/* Grid Days */}
              <div>
                <div className="grid grid-cols-7 gap-2.5 mb-2 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">
                  <span>Sun</span>
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                </div>

                <div className="grid grid-cols-7 gap-2 sm:gap-3">
                  {/* Empty offsets */}
                  {Array.from({ length: firstDayIndex }).map((_, idx) => (
                    <div key={`offset-${idx}`} className="aspect-square opacity-0 pointer-events-none" />
                  ))}

                  {/* Days listing */}
                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const day = idx + 1;
                    const skipped = skippedDays.includes(day);
                    const pref = mealPreference[day] || "veg";

                    return (
                      <div
                        key={`day-${day}`}
                        className={`border rounded-2xl p-2 flex flex-col justify-between aspect-square transition-all relative group select-none ${
                          skipped
                            ? "border-red-200 bg-red-50/50 dark:border-red-950 dark:bg-red-950/20 text-red-500"
                            : "border-gray-200 dark:border-gray-800 hover:shadow-md hover:border-blue-500 dark:hover:border-blue-400"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-sm">{day}</span>
                          {!skipped && (
                            <button
                              type="button"
                              onClick={() => handleTogglePreference(day)}
                              className="text-[10px] sm:text-xs hover:scale-110 active:scale-95 transition"
                              title="Toggle Veg/Non-Veg"
                            >
                              {pref === "veg" ? "🟢" : "🔴"}
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleSkipDay(day)}
                          className={`w-full mt-2 py-1 px-1 text-[9px] sm:text-xs font-bold rounded-lg transition-colors border ${
                            skipped
                              ? "bg-red-500 text-white border-red-600"
                              : "bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/50"
                          }`}
                        >
                          {skipped ? "Skipped" : "Skip Day"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Notification & Confirm */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t pt-5 mt-4">
                <div className="flex items-start gap-2.5 text-xs text-gray-500 max-w-sm">
                  <AlertCircle className="w-4 h-4 shrink-0 text-blue-500 mt-0.5" />
                  <span>Skipping days offsets your billing cycle. You will not be charged for dates marked as Skipped.</span>
                </div>
                
                <div className="flex items-center gap-3 shrink-0">
                  {configSuccess && (
                    <span className="text-xs font-bold text-green-600 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Calendar Saved
                    </span>
                  )}
                  <Button
                    onClick={handleSaveConfiguration}
                    disabled={savingConfig}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md px-6 min-h-[44px]"
                  >
                    {savingConfig ? "Saving Schedule..." : "Save Delivery Schedule"}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}