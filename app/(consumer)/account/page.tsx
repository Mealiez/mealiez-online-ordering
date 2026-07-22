"use client";

import React, { useState, useEffect } from "react";
import { User, Mail, Phone, MapPin, Shield, Check, Save, Sparkles, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { getClientUser, signOut, type AuthUser } from "@/lib/auth/client-session";
import { createClient } from "@/lib/supabase/client";

export default function AccountPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [dietPreference, setDietPreference] = useState("veg");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function loadUser() {
      const currentUser = await getClientUser();
      setUser(currentUser);
      if (currentUser) {
        setFullName(currentUser.full_name || "");
      }
      
      // Load other profile details from local storage as custom mock data fallback
      const storedProfile = localStorage.getItem("mealiez_profile_data");
      if (storedProfile) {
        try {
          const parsed = JSON.parse(storedProfile);
          if (parsed.phone) setPhone(parsed.phone);
          if (parsed.address) setAddress(parsed.address);
          if (parsed.dietPreference) setDietPreference(parsed.dietPreference);
          if (parsed.notificationsEnabled !== undefined) setNotificationsEnabled(parsed.notificationsEnabled);
        } catch (e) {}
      }
    }
    loadUser();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      // 1. Save to Supabase users table if authenticated
      if (user?.id) {
        const supabase = createClient();
        const { error } = await supabase
          .from("users")
          .update({ full_name: fullName })
          .eq("id", user.id);
        
        if (error) throw error;
      }

      // 2. Save profile specifics to localStorage
      const profileData = {
        fullName,
        phone,
        address,
        dietPreference,
        notificationsEnabled
      };
      localStorage.setItem("mealiez_profile_data", JSON.stringify(profileData));

      // Update cached session user
      if (user) {
        const updatedUser = { ...user, full_name: fullName };
        localStorage.setItem("mealiez_auth_user", JSON.stringify(updatedUser));
        setUser(updatedUser);
      }

      // Trigger standard event to refresh header navbar if needed
      window.dispatchEvent(new Event("storage"));

      setSuccessMsg("Profile settings saved successfully!");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update profile settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOutClick = async () => {
    await signOut();
    window.location.href = "/login";
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-48 h-48 bg-indigo-500/20 rounded-full blur-xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.full_name}
              className="w-24 h-24 rounded-full object-cover border-4 border-white/20 shadow-xl"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-md text-white border-2 border-white/30 flex items-center justify-center font-bold text-3xl shadow-xl">
              {fullName ? fullName.charAt(0).toUpperCase() : "U"}
            </div>
          )}
          <div className="text-center sm:text-left flex-grow">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-semibold tracking-wide border border-white/10 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Consumer Account
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">{fullName || "Guest User"}</h1>
            <p className="text-white/80 text-sm mt-1">{user?.email || "Configure your personal preference dashboard"}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left column options */}
        <div className="space-y-6">
          <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
            <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800/80">
              <h3 className="font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-500" /> Account Security
              </h3>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <div>
                <p className="text-xs text-gray-500">Role Rank</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-0.5">Consumer (Member)</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Registered Email</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-0.5 break-all">{user?.email || "Offline guest account"}</p>
              </div>
              <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSignOutClick}
                  className="w-full text-red-600 dark:text-red-400 border-red-200 dark:border-red-950 hover:bg-red-50 dark:hover:bg-red-950/20 font-medium"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out of Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column forms */}
        <div className="md:col-span-2 space-y-6">
          <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
            <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800/80">
              <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">Personal Information</h3>
              <p className="text-xs text-gray-500">Update your primary profile and contact details.</p>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              {successMsg && (
                <div className="p-4 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-300 rounded-xl border border-green-200 dark:border-green-900 flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 shrink-0" />
                  {successMsg}
                </div>
              )}
              {errorMsg && (
                <div className="p-4 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 rounded-xl border border-red-200 dark:border-red-900 text-sm">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" /> Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="Enter full name"
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-950 dark:border-gray-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" /> Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-950 dark:border-gray-800"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Primary Delivery Address
                </label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  placeholder="Enter house, flat number, street and building details"
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-950 dark:border-gray-800"
                />
              </div>
            </CardContent>
          </Card>

          {/* Preferences Card */}
          <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
            <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800/80">
              <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">Meal & App Preferences</h3>
              <p className="text-xs text-gray-500">Configure diet requirements and notification channels.</p>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Dietary Profile</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: "veg", label: "🟢 Veg Only" },
                    { id: "non-veg", label: "🔴 Non-Veg ok" },
                    { id: "jain", label: "🟡 Jain dietary" }
                  ].map((diet) => (
                    <button
                      key={diet.id}
                      type="button"
                      onClick={() => setDietPreference(diet.id)}
                      className={`py-3 px-2 text-center text-sm font-semibold rounded-xl border transition-all ${
                        dietPreference === diet.id
                          ? "border-blue-600 bg-blue-50 text-blue-600 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-400"
                          : "border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-950"
                      }`}
                    >
                      {diet.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-950 rounded-2xl border dark:border-gray-800">
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">Enable Daily Notifications</h4>
                  <p className="text-xs text-gray-500">Receive alerts before checkout cutoffs and plan cancellations.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notificationsEnabled}
                    onChange={(e) => setNotificationsEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white shadow-md font-semibold px-6"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? "Saving Changes..." : "Save Settings"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}