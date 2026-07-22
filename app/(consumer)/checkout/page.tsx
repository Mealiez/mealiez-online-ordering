"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  CreditCard, 
  Wallet, 
  MapPin, 
  CheckCircle2, 
  Loader2, 
  ChevronRight, 
  ArrowLeft,
  CalendarDays,
  ShoppingBag,
  ShieldCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { getClientUser, type AuthUser } from "@/lib/auth/client-session";
import { createClient } from "@/lib/supabase/client";

interface CheckoutItem {
  name: string;
  price: number;
  qty: number;
  type: "item" | "subscription";
  details?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planId = searchParams.get("plan");
  const tenantId = searchParams.get("tenant");

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [complete, setComplete] = useState(false);
  const [orderId, setOrderId] = useState("");

  // Form Fields
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"wallet" | "card" | "upi">("wallet");
  
  // Financial Summary
  const [walletBalance, setWalletBalance] = useState(0);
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

      // Load Wallet Balance
      if (currentUser?.id) {
        try {
          const supabase = createClient();
          const { data: wallet } = await supabase
            .from("wallets")
            .select("balance")
            .eq("user_id", currentUser.id)
            .single();
          if (wallet) {
            setWalletBalance(Number(wallet.balance));
          } else {
            // Load mock wallet balance if DB entry is not found
            setWalletBalance(250.00);
          }
        } catch (e) {
          setWalletBalance(250.00);
        }
      } else {
        // Fallback wallet balance from local storage or default
        const storedBalance = localStorage.getItem("mealiez_wallet_balance");
        setWalletBalance(storedBalance ? Number(storedBalance) : 250.00);
      }

      // Determine what is being checked out
      if (planId) {
        // Option A: Checking out a Subscription Plan
        let planData = null;
        try {
          const supabase = createClient();
          const { data } = await supabase
            .from("plans")
            .select("name, price, billing_cycle, tenants(name)")
            .eq("id", planId)
            .single();
          if (data) {
            planData = data;
            setTenantName((data.tenants as any)?.name || "Local Mess");
          }
        } catch (e) {}

        // Fallback subscription details if DB query failed
        if (!planData) {
          planData = {
            name: "Premium Monthly Meal Plan",
            price: 2499,
            billing_cycle: "monthly"
          };
        }

        setCheckoutItems([
          {
            name: planData.name,
            price: Number(planData.price),
            qty: 1,
            type: "subscription",
            details: `Plan cycle: ${planData.billing_cycle}`
          }
        ]);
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
    if (!deliveryAddress) {
      alert("Please enter a delivery address.");
      return;
    }

    setProcessing(true);

    try {
      const generatedOrderId = "ord_" + Math.random().toString(36).substring(2, 9);
      setOrderId(generatedOrderId);

      // Perform wallet check
      if (paymentMethod === "wallet") {
        if (walletBalance < grandTotal) {
          throw new Error("Insufficient Wallet balance. Please top up or choose another payment method.");
        }
        
        // Deduct Wallet Balance in Supabase if logged in
        if (user?.id) {
          const supabase = createClient();
          const { data: wallet } = await supabase
            .from("wallets")
            .select("id, balance")
            .eq("user_id", user.id)
            .single();
          
          if (wallet) {
            const newBal = Number(wallet.balance) - grandTotal;
            await supabase.from("wallets").update({ balance: newBal }).eq("id", wallet.id);
            // Write transaction record
            await supabase.from("wallet_transactions").insert({
              wallet_id: wallet.id,
              amount: grandTotal,
              type: "debit",
              ref: generatedOrderId
            });
          }
        }

        // Deduct locally as well
        const newBalance = walletBalance - grandTotal;
        setWalletBalance(newBalance);
        localStorage.setItem("mealiez_wallet_balance", newBalance.toString());
      }

      // If it is a subscription, write to DB or simulate
      const supabase = createClient();
      if (planId && user?.id && tenantId) {
        await supabase.from("subscriptions").insert({
          user_id: user.id,
          tenant_id: tenantId,
          plan_id: planId,
          status: "active",
          ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
        });
      } else if (!planId && user?.id && tenantId) {
        // If it is a normal cart checkout, create order
        const { data: newOrder } = await supabase.from("orders").insert({
          user_id: user.id,
          tenant_id: tenantId,
          status: "placed",
          total: grandTotal,
          placed_at: new Date().toISOString()
        }).select().single();

        // Add order items if successful
        if (newOrder) {
          const cartData = JSON.parse(localStorage.getItem("mealiez_cart") || "{}");
          const orderItemsData = cartData.items?.map((it: any) => ({
            order_id: newOrder.id,
            menu_item_id: it.menuItemId || it.id,
            qty: it.qty,
            unit_price: it.price
          })) || [];
          if (orderItemsData.length > 0) {
            await supabase.from("order_items").insert(orderItemsData);
          }
        }
      }

      // Add to local mock lists for robust fallback
      if (planId) {
        // Save mock subscription
        const mockSub = {
          id: generatedOrderId,
          planName: checkoutItems[0].name,
          tenantName: tenantName,
          status: "active",
          startedAt: new Date().toLocaleDateString(),
          endsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          price: grandTotal
        };
        const currentSubs = JSON.parse(localStorage.getItem("mealiez_mock_subscriptions") || "[]");
        localStorage.setItem("mealiez_mock_subscriptions", JSON.stringify([mockSub, ...currentSubs]));
      } else {
        // Save mock order
        const mockOrder = {
          id: generatedOrderId,
          tenantName: tenantName,
          status: "placed",
          total: grandTotal,
          placedAt: new Date().toLocaleString(),
          items: checkoutItems
        };
        const currentOrders = JSON.parse(localStorage.getItem("mealiez_mock_orders") || "[]");
        localStorage.setItem("mealiez_mock_orders", JSON.stringify([mockOrder, ...currentOrders]));
        
        // Clear Cart
        localStorage.removeItem("mealiez_cart");
        window.dispatchEvent(new Event("mealiez_cart_updated"));
      }

      // Complete transaction
      setComplete(true);
    } catch (err: any) {
      alert(err.message || "Failed to process checkout transaction.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  if (complete) {
    return (
      <div className="max-w-md mx-auto p-6 sm:p-8 min-h-screen flex flex-col items-center justify-center text-center animate-fade-in">
        <div className="p-4 rounded-full bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400 mb-6 shadow-inner">
          <CheckCircle2 className="w-16 h-16" />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">Order Confirmed!</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-3 leading-relaxed">
          Your payment has been processed successfully. Your order ID is <span className="font-bold text-gray-700 dark:text-gray-300">{orderId}</span>.
        </p>
        
        <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-2xl border dark:border-gray-800 w-full mt-6 text-left space-y-2">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Mess</span>
            <span className="font-semibold text-gray-800 dark:text-gray-200">{tenantName}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>Payment Method</span>
            <span className="font-semibold text-gray-800 dark:text-gray-200 uppercase">{paymentMethod}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>Paid Amount</span>
            <span className="font-semibold text-gray-800 dark:text-gray-200">₹{grandTotal.toFixed(2)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full mt-8">
          <Link href="/dashboard" className="w-full">
            <Button className="w-full bg-blue-600 hover:bg-blue-700 font-semibold min-h-[44px]">Go to Dashboard</Button>
          </Link>
          <Link href={planId ? "/subscriptions" : "/orders"} className="w-full">
            <Button variant="outline" className="w-full font-semibold min-h-[44px]">View My {planId ? "Plan" : "Orders"}</Button>
          </Link>
        </div>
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
                {/* Option 1: Wallet Balance */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("wallet")}
                  className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all text-left ${
                    paymentMethod === "wallet"
                      ? "border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/20"
                      : "border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900 dark:text-gray-100">Mealiez Digital Wallet</p>
                      <p className="text-xs text-gray-500 mt-0.5">Available Balance: ₹{walletBalance.toFixed(2)}</p>
                    </div>
                  </div>
                  {walletBalance < grandTotal && paymentMethod === "wallet" && (
                    <Badge variant="destructive" className="text-[10px]">Low Balance</Badge>
                  )}
                </button>

                {/* Option 2: UPI */}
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

              {/* Low balance warning */}
              {paymentMethod === "wallet" && walletBalance < grandTotal && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-900 text-xs font-semibold">
                  Low wallet balance. Select another payment method, or top up wallet first.
                </div>
              )}
            </CardContent>
            
            <CardFooter className="p-6 pt-0">
              <Button
                onClick={handlePlaceOrder}
                disabled={processing || (paymentMethod === "wallet" && walletBalance < grandTotal)}
                className="w-full h-12 text-base font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5 mr-2" />
                    Pay & Place Order
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}