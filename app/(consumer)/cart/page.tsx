"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingBag, Plus, Minus, Trash2, ArrowRight, Tag, AlertCircle, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CartItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  qty: number;
  image_url?: string;
  description?: string;
}

interface Cart {
  tenantId: string;
  tenantName: string;
  items: CartItem[];
}

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [couponApplied, setCouponApplied] = useState("");

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    try {
      const stored = localStorage.getItem("mealiez_cart");
      if (stored) {
        setCart(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to parse cart", e);
    }
  };

  const updateQuantity = (itemId: string, newQty: number) => {
    if (!cart) return;

    let updatedItems = cart.items.map((item) => {
      if (item.id === itemId) {
        return { ...item, qty: Math.max(1, newQty) };
      }
      return item;
    });

    const updatedCart = { ...cart, items: updatedItems };
    setCart(updatedCart);
    localStorage.setItem("mealiez_cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("mealiez_cart_updated"));
  };

  const removeItem = (itemId: string) => {
    if (!cart) return;

    const updatedItems = cart.items.filter((item) => item.id !== itemId);
    
    if (updatedItems.length === 0) {
      setCart(null);
      localStorage.removeItem("mealiez_cart");
    } else {
      const updatedCart = { ...cart, items: updatedItems };
      setCart(updatedCart);
      localStorage.setItem("mealiez_cart", JSON.stringify(updatedCart));
    }
    window.dispatchEvent(new Event("mealiez_cart_updated"));
  };

  const applyCoupon = () => {
    setCouponError("");
    setDiscount(0);
    setCouponApplied("");

    if (!cart) return;
    const code = couponCode.trim().toUpperCase();

    if (code === "MEALIEZ10") {
      setDiscount(0.10); // 10% off
      setCouponApplied("MEALIEZ10");
    } else if (code === "FREE50") {
      setDiscount(50); // flat 50 Rs off
      setCouponApplied("FREE50");
    } else {
      setCouponError("Invalid coupon code. Try MEALIEZ10 or FREE50");
    }
  };

  const removeCoupon = () => {
    setCouponApplied("");
    setDiscount(0);
    setCouponCode("");
  };

  const getSubtotal = () => {
    if (!cart) return 0;
    return cart.items.reduce((acc, item) => acc + item.price * item.qty, 0);
  };

  const subtotal = getSubtotal();
  const calculatedDiscount = discount <= 1 ? subtotal * discount : discount;
  const deliveryFee = subtotal > 0 ? 30 : 0;
  const gstTax = subtotal * 0.05; // 5% GST on meals
  const grandTotal = Math.max(0, subtotal - calculatedDiscount + deliveryFee + gstTax);

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen flex flex-col items-center justify-center text-center animate-fade-in">
        <div className="p-6 rounded-full bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 mb-6 shadow-inner">
          <ShoppingCart className="w-16 h-16 animate-bounce" />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">Your Cart is Empty</h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-sm mt-3 leading-relaxed">
          Looks like you haven't added any meals to your ordering cart yet. Find delicious messes nearby and subscribe or order fresh food.
        </p>
        <Link href="/marketplace" className="mt-8">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold min-h-[44px] px-8 shadow-lg shadow-blue-500/20">
            Explore Messes
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Shopping Cart</span>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mt-1">Review Your Order</h1>
          <p className="text-sm text-gray-500 mt-1.5">
            Ordering from: <span className="font-bold text-gray-800 dark:text-gray-200">{cart.tenantName}</span>
          </p>
        </div>
        <Link href="/marketplace">
          <Button variant="outline" className="min-h-[44px] px-5 font-semibold">
            Add More Items
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Items list */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-orange-50/50 border border-orange-100 dark:bg-orange-950/20 dark:border-orange-900/50 p-4 rounded-2xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
            <div className="text-xs text-orange-800 dark:text-orange-300">
              <span className="font-bold">Single Mess Policy:</span> Your cart is scoped to this mess only. To order from a different mess, you must clear this cart first.
            </div>
          </div>

          <div className="space-y-4">
            {cart.items.map((item) => (
              <Card key={item.id} className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden hover:shadow-md transition">
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
                  {item.image_url ? (
                    <img 
                      src={item.image_url} 
                      alt={item.name} 
                      className="w-20 h-20 rounded-xl object-cover border bg-gray-50 dark:bg-gray-800 shrink-0" 
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl border bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-2xl shrink-0">
                      🍲
                    </div>
                  )}

                  <div className="flex-grow">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 leading-tight">{item.name}</h3>
                    <p className="text-xs text-gray-500 line-clamp-1 mt-1">{item.description || "Freshly cooked meal item."}</p>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-300 mt-2">₹{item.price}</p>
                  </div>

                  {/* Quantity and controls */}
                  <div className="flex sm:flex-col items-center justify-between sm:items-end gap-4 border-t pt-3 sm:border-0 sm:pt-0">
                    <div className="flex items-center gap-1.5 border dark:border-gray-800 rounded-xl p-1 bg-gray-50 dark:bg-gray-950">
                      <button 
                        onClick={() => updateQuantity(item.id, item.qty - 1)}
                        className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-gray-900 dark:text-gray-100">{item.qty}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.qty + 1)}
                        className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    
                    <button 
                      onClick={() => removeItem(item.id)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 p-2 rounded-xl transition flex items-center gap-1.5 text-xs font-semibold"
                    >
                      <Trash2 className="w-4 h-4" /> Remove
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Right Side: Order Summary */}
        <div className="space-y-6">
          <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-md">
            <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800/80">
              <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">Order Summary</h3>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {/* Receipt Lines */}
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">₹{subtotal.toFixed(2)}</span>
                </div>
                
                {calculatedDiscount > 0 && (
                  <div className="flex justify-between text-green-600 dark:text-green-400">
                    <span className="flex items-center gap-1">Discount Coupon ({couponApplied})</span>
                    <span className="font-semibold">-₹{calculatedDiscount.toFixed(2)}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Delivery Charges</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">₹{deliveryFee.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Taxes (GST 5%)</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">₹{gstTax.toFixed(2)}</span>
                </div>

                <div className="border-t pt-3 flex justify-between text-base font-extrabold text-gray-900 dark:text-white">
                  <span>Grand Total</span>
                  <span>₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Coupon inputs */}
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" /> Apply Coupon
                </label>
                {couponApplied ? (
                  <div className="p-3 bg-green-50 dark:bg-green-950/20 text-green-800 dark:text-green-400 rounded-xl border border-green-200 dark:border-green-900/50 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold">{couponApplied}</span> applied! (₹{calculatedDiscount.toFixed(0)} saved)
                    </div>
                    <button onClick={removeCoupon} className="font-bold underline text-red-500 hover:text-red-600">Remove</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value)}
                      placeholder="e.g. MEALIEZ10"
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm dark:bg-gray-950 dark:border-gray-800"
                    />
                    <Button onClick={applyCoupon} size="sm" className="bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900">Apply</Button>
                  </div>
                )}
                {couponError && <p className="text-xs text-red-500 font-medium">{couponError}</p>}
                {!couponApplied && (
                  <p className="text-[10px] text-gray-400">Tip: Use code <span className="font-bold">MEALIEZ10</span> for 10% off or <span className="font-bold">FREE50</span> for ₹50 off</p>
                )}
              </div>
            </CardContent>
            <CardFooter className="bg-gray-50 dark:bg-gray-950/50 p-6 border-t">
              <Link href={`/checkout?tenant=${cart.tenantId}`} className="w-full">
                <Button className="w-full h-12 text-base font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20">
                  Proceed to Checkout <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}