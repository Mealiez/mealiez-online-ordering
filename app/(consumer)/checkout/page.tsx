"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { 
  CreditCard, 
  MapPin, 
  Loader2, 
  ChevronRight, 
  ArrowLeft,
  ShieldCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { getClientUser, type AuthUser } from "@/lib/auth/client-session";
import { createClient } from "@/lib/supabase/client";
import { getCheckoutAvailability } from "@/lib/commerce/checkout-gate";

interface CheckoutItem {
  name: string;
  price: number;
  qty: number;
  type: "item" | "subscription";
  details?: string;
}

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const planId = searchParams.get("plan");
  const tenantId = searchParams.get("tenant");

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const checkoutAvailability = getCheckoutAvailability();

  // Form Fields
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "upi">("upi");

  // Financial Summary (read-only preview until Phase 08 checkout settlement)
  const [checkoutItems, setCheckoutItems] = useState<CheckoutItem[]>([]);
  const [tenantName, setTenantName] = useState("Local Mess");

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const currentUser = await getClientUser();
      setUser(currentUser);

      // Load Profile fallback
      const storedProfile = localStorage.getItem("mealiez_profile_data");
      if (storedProfile) {
        try {
          const parsed = JSON.parse(storedProfile);
          if (parsed.address) setDeliveryAddress(parsed.address);
          if (parsed.phone) setPhone(parsed.phone);
        } catch (e) {}
      }

      // Determine what is being checked out (read-only; no mock plan/wallet fallback)
      if (planId) {
        try {
          const supabase = createClient();
          const { data } = await supabase
            .from("plans")
            .select("name, price, billing_cycle, tenants(name)")
            .eq("id", planId)
            .single();
          if (data) {
            setTenantName((data.tenants as any)?.name || "Local Mess");
            setCheckoutItems([
              {
                name: data.name,
                price: Number(data.price),
                qty: 1,
                type: "subscription",
                details: `Plan cycle: ${data.billing_cycle}`
              }
            ]);
          }
        } catch (e) {}
      } else {
        // Option B: Checking out items in Cart
        try {
          const storedCart = localStorage.getItem("mealiez_cart");
          if (storedCart) {
            const parsedCart = JSON.parse(storedCart);
            setTenantName(parsedCart.tenantName || "Local Mess");
            const items: CheckoutItem[] = parsedCart.items.map((it: any) => ({
              name: it.name,
              price: Number(it.price),
              qty: Number(it.qty),
              type: "item",
              details: it.description
            }));
            setCheckoutItems(items);
          }
        } catch (e) {}
      }

      setLoading(false);
    }

    loadData();
  }, [planId, tenantId]);

  const getSubtotal = () => {
    return checkoutItems.reduce((acc, it) => acc + it.price * it.qty, 0);
  };

  const subtotal = getSubtotal();
  const deliveryFee = checkoutItems[0]?.type === "subscription" ? 0 : 30;
  const gstTax = checkoutItems[0]?.type === "subscription" ? 0 : subtotal * 0.05;
  const grandTotal = subtotal + deliveryFee + gstTax;

  const handlePlaceOrder = async () => {
    // 01.07 containment: block all client/localStorage/mock financial mutations until real Razorpay settlement
    setCheckoutError(checkoutAvailability.message);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-md mx-auto p-6 text-center min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold">No items to checkout</h2>
        <p className="text-gray-500 mt-2">Add items to your cart or select a meal subscription plan to proceed.</p>
        <Link href="/marketplace" className="mt-4">
          <Button>Back to Marketplace</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen space-y-8 animate-fade-in">
      {/* Top Banner Navigation */}
      <div className="flex items-center gap-2 text-sm text-gray-500 border-b pb-4">
        <Link href="/cart" className="hover:text-blue-500 flex items-center gap-1 font-medium">
          <ArrowLeft className="w-4 h-4" /> Cart
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="font-bold text-gray-900 dark:text-gray-100">Secure Checkout</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Form Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Details */}
          <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
            <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800/80">
              <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-500" /> Delivery Details
              </h3>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Deliver To Address</label>
                <textarea
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  rows={3}
                  required
                  placeholder="Enter house/flat number, road, apartment name and landmark"
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-950 dark:border-gray-800 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Contact Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-950 dark:border-gray-800 text-sm"
                />
              </div>
            </CardContent>
          </Card>

          {/* Payment Methods */}
          <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
            <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800/80">
              <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-500" /> Payment Method
              </h3>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-3">
                {/* Option 1: UPI */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("upi")}
                  className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all text-left ${
                    paymentMethod === "upi"
                      ? "border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/20"
                      : "border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400 font-extrabold text-[10px] tracking-tight">
                      UPI
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900 dark:text-gray-100">Google Pay / PhonePe / UPI</p>
                      <p className="text-xs text-gray-500 mt-0.5">Pay via any installed UPI application.</p>
                    </div>
                  </div>
                </button>

                {/* Option 3: Credit/Debit Card */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all text-left ${
                    paymentMethod === "card"
                      ? "border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/20"
                      : "border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900 dark:text-gray-100">Credit or Debit Card</p>
                      <p className="text-xs text-gray-500 mt-0.5">Visa, Mastercard, RuPay cards accepted.</p>
                    </div>
                  </div>
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Summary & Proceed */}
        <div className="space-y-6">
          <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-md">
            <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800/80">
              <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">Order Summary</h3>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {/* Checkout list */}
              <div className="space-y-3.5 pb-4 border-b border-gray-100 dark:border-gray-800">
                {checkoutItems.map((item, idx) => (
                  <div key={idx} className="flex items-start justify-between gap-3 text-sm">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-gray-100 leading-tight">
                        {item.name} <span className="text-gray-400 font-normal">x {item.qty}</span>
                      </p>
                      {item.details && <p className="text-[10px] text-gray-500 mt-0.5">{item.details}</p>}
                    </div>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">₹{(item.price * item.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Fee list */}
              <div className="space-y-2 text-sm pb-4 border-b border-gray-100 dark:border-gray-800">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">₹{subtotal.toFixed(2)}</span>
                </div>
                {deliveryFee > 0 && (
                  <div className="flex justify-between text-gray-500">
                    <span>Delivery fee</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">₹{deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                {gstTax > 0 && (
                  <div className="flex justify-between text-gray-500">
                    <span>Taxes (GST 5%)</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">₹{gstTax.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="flex justify-between text-base font-extrabold text-gray-900 dark:text-white pt-2">
                <span>Grand Total</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 rounded-xl border border-amber-200 dark:border-amber-900 text-xs font-semibold">
                {checkoutError || checkoutAvailability.message}
              </div>
            </CardContent>
            
            <CardFooter className="p-6 pt-0">
              <Button
                onClick={handlePlaceOrder}
                disabled={!checkoutAvailability.available}
                className="w-full h-12 text-base font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 disabled:opacity-50"
              >
                <ShieldCheck className="w-5 h-5 mr-2" />
                Checkout Unavailable
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}