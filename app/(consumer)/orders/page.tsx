"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { History, RefreshCw, ChevronDown, ChevronUp, ShoppingBag, Calendar, Star, CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getClientUser, type AuthUser } from "@/lib/auth/client-session";
import { createClient } from "@/lib/supabase/client";

interface OrderItem {
  name: string;
  price: number;
  qty: number;
  details?: string;
}

interface Order {
  id: string;
  tenantName: string;
  status: "pending_payment" | "placed" | "preparing" | "ready" | "delivered" | "cancelled";
  total: number;
  placedAt: string;
  items: OrderItem[];
}

export default function OrdersPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    const currentUser = await getClientUser();
    setUser(currentUser);

    let fetchedOrders: Order[] = [];

    // Query from Supabase if logged in
    if (currentUser?.id) {
      try {
        const supabase = createClient();
        const { data: dbOrders } = await supabase
          .from("orders")
          .select(`
            id, 
            status, 
            total, 
            placed_at,
            tenants(name),
            order_items(
              qty,
              unit_price,
              menu_items(name, description)
            )
          `)
          .eq("user_id", currentUser.id)
          .order("placed_at", { ascending: false });

        if (dbOrders && dbOrders.length > 0) {
          fetchedOrders = dbOrders.map((ord: any) => ({
            id: ord.id,
            tenantName: ord.tenants?.name || "Local Mess",
            status: ord.status,
            total: Number(ord.total),
            placedAt: ord.placed_at ? new Date(ord.placed_at).toLocaleString() : new Date().toLocaleString(),
            items: ord.order_items?.map((item: any) => ({
              name: item.menu_items?.name || "Meal Item",
              price: Number(item.unit_price),
              qty: Number(item.qty),
              details: item.menu_items?.description
            })) || []
          }));
        }
      } catch (e) {
        console.error("Supabase orders query failed", e);
      }
    }

    // Local Storage Mock fallback
    if (fetchedOrders.length === 0) {
      const stored = localStorage.getItem("mealiez_mock_orders");
      if (stored) {
        try {
          fetchedOrders = JSON.parse(stored);
        } catch (e) {}
      } else {
        // Sample seed order
        fetchedOrders = [
          {
            id: "ord_init123",
            tenantName: "Dilli Rasoi Mess",
            status: "delivered",
            total: 215.00,
            placedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleString(),
            items: [
              { name: "Executive Veg Thali", price: 150.00, qty: 1, details: "Paneer, Dal Makhani, Roti, Rice" },
              { name: "Sweet Lassi", price: 35.00, qty: 1, details: "Chilled yogurt shake" }
            ]
          }
        ];
        localStorage.setItem("mealiez_mock_orders", JSON.stringify(fetchedOrders));
      }
    }

    setOrders(fetchedOrders);
    setLoading(false);
  };

  const toggleExpandOrder = (id: string) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  const getStatusBadge = (status: Order["status"]) => {
    const config = {
      pending_payment: { label: "Pending Payment", bg: "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/20 dark:text-yellow-400 dark:border-yellow-900" },
      placed: { label: "Placed", bg: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900" },
      preparing: { label: "Preparing", bg: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900" },
      ready: { label: "Ready", bg: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900" },
      delivered: { label: "Delivered", bg: "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900" },
      cancelled: { label: "Cancelled", bg: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900" }
    };

    const style = config[status] || config.placed;
    return (
      <Badge variant="outline" className={`py-1 px-2.5 font-semibold text-xs border ${style.bg}`}>
        {style.label}
      </Badge>
    );
  };

  // Re-order feature: restore items to cart
  const handleReorder = (order: Order) => {
    const cartItems = order.items.map((it) => ({
      id: "cart_item_" + Math.random().toString(36).substring(2, 9),
      menuItemId: it.name.toLowerCase().replace(/\s+/g, "_"),
      name: it.name,
      price: it.price,
      qty: it.qty,
      description: it.details
    }));

    const cartData = {
      tenantId: "tenant_reorder",
      tenantName: order.tenantName,
      items: cartItems
    };

    localStorage.setItem("mealiez_cart", JSON.stringify(cartData));
    window.dispatchEvent(new Event("mealiez_cart_updated"));
    window.location.href = "/cart";
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Order Logs</span>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mt-1">My Orders</h1>
        </div>
        <Button variant="outline" size="sm" onClick={loadOrders} disabled={loading} className="min-h-[40px] px-3.5">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {loading ? (
        <div className="py-24 flex justify-center">
          <RefreshCw className="w-10 h-10 animate-spin text-blue-600" />
        </div>
      ) : orders.length === 0 ? (
        <Card className="border-dashed p-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto">
          <History className="w-16 h-16 text-gray-300 dark:text-gray-700 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">No Orders Found</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs mt-2 leading-relaxed">
            You haven't placed any individual meal orders yet. Order some single items or meals from your favourite mess.
          </p>
          <Link href="/marketplace" className="mt-6">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold">Browse Marketplace</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            return (
              <Card 
                key={order.id} 
                className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:shadow-sm transition duration-200 overflow-hidden"
              >
                <div 
                  onClick={() => toggleExpandOrder(order.id)}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-2xl shrink-0 mt-0.5">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-gray-900 dark:text-gray-100">{order.tenantName}</h3>
                      <p className="text-[11px] text-gray-500 mt-1 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> Placed at {order.placedAt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 sm:self-center">
                    <div className="text-right hidden sm:block">
                      <p className="text-[10px] text-gray-400 font-semibold uppercase">Total Paid</p>
                      <p className="text-sm font-extrabold text-gray-900 dark:text-white">₹{order.total.toFixed(2)}</p>
                    </div>
                    <div>
                      {getStatusBadge(order.status)}
                    </div>
                    <div className="text-gray-400 p-1">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/30 space-y-4 animate-slide-down">
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Ordered Items</h4>
                      <div className="space-y-2">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-start gap-4 text-sm py-1">
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-gray-100">
                                {item.name} <span className="text-gray-400 font-normal">x {item.qty}</span>
                              </p>
                              {item.details && <p className="text-[10px] text-gray-500 mt-0.5">{item.details}</p>}
                            </div>
                            <span className="font-bold text-gray-800 dark:text-gray-200">₹{(item.price * item.qty).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center border-t border-gray-100 dark:border-gray-800 pt-4 text-xs">
                      <div className="sm:hidden">
                        <span className="text-gray-500">Paid:</span> <span className="font-bold text-gray-900 dark:text-white">₹{order.total.toFixed(2)}</span>
                      </div>
                      
                      <div className="flex gap-2.5 ml-auto">
                        <Button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReorder(order);
                          }}
                          variant="outline" 
                          size="sm"
                          className="h-9 px-4 font-semibold text-xs border-gray-300 dark:border-gray-700"
                        >
                          Reorder Items
                        </Button>
                        {order.status === "delivered" && (
                          <Link href={`/marketplace`} onClick={(e) => e.stopPropagation()}>
                            <Button 
                              size="sm"
                              className="h-9 px-4 font-semibold text-xs bg-blue-600 hover:bg-blue-700 text-white"
                            >
                              <Star className="w-3.5 h-3.5 mr-1 text-yellow-300 fill-yellow-300" /> Write Review
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}