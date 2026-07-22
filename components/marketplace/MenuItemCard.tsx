"use client";

import React, { useState, useEffect } from "react";
import { Plus, Minus, ShoppingBag, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardContent } from "@/components/ui/card";

interface MenuItemCardProps {
  item: {
    id: string;
    name: string;
    description?: string;
    price: number;
    is_available: boolean;
    stock_qty?: number | null;
    image_url?: string;
  };
  tenantId: string;
  tenantName: string;
}

export default function MenuItemCard({ item, tenantId, tenantName }: MenuItemCardProps) {
  const [qty, setQty] = useState(0);
  const [showConflictModal, setShowConflictModal] = useState(false);

  useEffect(() => {
    // Check if item is already in the cart
    try {
      const stored = localStorage.getItem("mealiez_cart");
      if (stored) {
        const cart = JSON.parse(stored);
        if (cart.tenantId === tenantId) {
          const cartItem = cart.items?.find((i: any) => i.menuItemId === item.id);
          if (cartItem) {
            setQty(cartItem.qty);
          }
        }
      }
    } catch (e) {}
  }, [item.id, tenantId]);

  const updateCart = (newQty: number) => {
    try {
      const stored = localStorage.getItem("mealiez_cart");
      let cart = stored ? JSON.parse(stored) : { tenantId, tenantName, items: [] };

      // 1. Conflict Check: Single-mess cart validation
      if (cart.items?.length > 0 && cart.tenantId !== tenantId) {
        setShowConflictModal(true);
        return;
      }

      // Ensure proper structure
      cart.tenantId = tenantId;
      cart.tenantName = tenantName;
      if (!cart.items) cart.items = [];

      if (newQty <= 0) {
        // Remove item from cart
        cart.items = cart.items.filter((i: any) => i.menuItemId !== item.id);
        if (cart.items.length === 0) {
          localStorage.removeItem("mealiez_cart");
        } else {
          localStorage.setItem("mealiez_cart", JSON.stringify(cart));
        }
        setQty(0);
      } else {
        // Update or add item
        const existingIdx = cart.items.findIndex((i: any) => i.menuItemId === item.id);
        if (existingIdx > -1) {
          cart.items[existingIdx].qty = newQty;
        } else {
          cart.items.push({
            id: "cart_item_" + Math.random().toString(36).substring(2, 9),
            menuItemId: item.id,
            name: item.name,
            price: item.price,
            qty: newQty,
            image_url: item.image_url,
            description: item.description
          });
        }
        localStorage.setItem("mealiez_cart", JSON.stringify(cart));
        setQty(newQty);
      }

      // Dispatch event to refresh layout counters
      window.dispatchEvent(new Event("mealiez_cart_updated"));
    } catch (e) {
      console.error("Cart update error", e);
    }
  };

  const forceUpdateCart = () => {
    // Clear other mess cart items and overwrite with current mess
    try {
      const cart = {
        tenantId,
        tenantName,
        items: [
          {
            id: "cart_item_" + Math.random().toString(36).substring(2, 9),
            menuItemId: item.id,
            name: item.name,
            price: item.price,
            qty: 1,
            image_url: item.image_url,
            description: item.description
          }
        ]
      };
      localStorage.setItem("mealiez_cart", JSON.stringify(cart));
      setQty(1);
      setShowConflictModal(false);
      window.dispatchEvent(new Event("mealiez_cart_updated"));
    } catch (e) {}
  };

  const handleIncrement = () => {
    updateCart(qty + 1);
  };

  const handleDecrement = () => {
    updateCart(qty - 1);
  };

  return (
    <>
      <Card className="overflow-hidden flex flex-col hover:shadow-lg border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 transition-all duration-300">
        {item.image_url && (
          <div className="h-40 bg-gray-50 dark:bg-gray-800 overflow-hidden relative">
            <img 
              src={item.image_url} 
              alt={item.name} 
              className="w-full h-full object-cover hover:scale-103 transition duration-300" 
            />
            {qty > 0 && (
              <Badge className="absolute top-2 left-2 bg-blue-600 text-white font-bold text-[10px] px-2 py-0.5">
                {qty} in Cart
              </Badge>
            )}
          </div>
        )}
        <CardHeader className="p-5 pb-2">
          <h4 className="font-extrabold text-lg leading-tight text-gray-900 dark:text-white truncate">{item.name}</h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mt-1 leading-relaxed">{item.description}</p>
        </CardHeader>
        <CardContent className="p-5 pt-0 flex justify-between items-center mt-auto gap-3">
          <span className="font-black text-xl text-gray-900 dark:text-white">₹{item.price}</span>
          
          <div className="shrink-0">
            {!item.is_available ? (
              <Badge variant="destructive" className="font-bold text-xs">Sold out</Badge>
            ) : qty > 0 ? (
              <div className="flex items-center gap-1 border dark:border-gray-800 rounded-xl p-0.5 bg-gray-50 dark:bg-gray-950 shadow-sm">
                <button 
                  onClick={handleDecrement}
                  className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-850 text-gray-600 dark:text-gray-400 transition"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center text-xs font-black text-gray-900 dark:text-gray-100">{qty}</span>
                <button 
                  onClick={handleIncrement}
                  className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-850 text-gray-600 dark:text-gray-400 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Button 
                onClick={handleIncrement}
                size="sm"
                className="h-8 px-3 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </Button>
            )}
          </div>
        </CardContent>

        {/* Small stock notice at the bottom */}
        {item.is_available && item.stock_qty !== undefined && item.stock_qty !== null && item.stock_qty <= 5 && (
          <div className="bg-orange-50 dark:bg-orange-950/20 border-t border-orange-100 dark:border-orange-900/50 py-1.5 px-5 text-center text-[10px] font-bold text-orange-700 dark:text-orange-400">
            Hurry! Only {item.stock_qty} servings left
          </div>
        )}
      </Card>

      {/* Cart Conflict Dialog */}
      {showConflictModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm px-4">
          <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-3xl p-6 shadow-2xl max-w-md w-full animate-scale-up text-center space-y-4">
            <div className="inline-flex p-3 rounded-full bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 mb-1">
              <AlertTriangle className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Replace Cart Items?</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              Your cart currently contains items from another mess. Ordering meals is limited to one mess at a time. Do you want to clear your cart and add this item instead?
            </p>
            
            <div className="pt-3 flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowConflictModal(false)}
                className="w-full font-semibold min-h-[44px]"
              >
                Keep Existing
              </Button>
              <Button
                onClick={forceUpdateCart}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold min-h-[44px]"
              >
                Clear & Add
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
