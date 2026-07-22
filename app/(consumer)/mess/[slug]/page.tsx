import React from 'react'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'
import MenuItemCard from '@/components/marketplace/MenuItemCard'
import { Star, MapPin, Sparkles, BookOpen } from 'lucide-react'

export const revalidate = 30 // SSR cache configuration for SEO and speed

async function getMessData(slug: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!, 
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    const { data: tenantRef } = await supabase.from('tenants').select('id').eq('slug', slug).single()
    
    if (!tenantRef) return getFallbackData(slug)

    const res = await fetch(`${appUrl}/api/v1/marketplace/${tenantRef.id}`, {
      next: { revalidate: 30 }
    })
    if (!res.ok) return getFallbackData(slug)
    return await res.json()
  } catch (e) {
    return getFallbackData(slug)
  }
}

// Robust fallback data for offline preview and local mock databases
function getFallbackData(slug: string) {
  const dataset: Record<string, any> = {
    "dilli-rasoi-mess": {
      tenant: {
        id: "tenant_1",
        name: "Dilli Rasoi Mess",
        slug: "dilli-rasoi-mess",
        description: "Authentic Delhi-style North Indian meals. Fresh rotis, aromatic dals, paneer specials and rich gravies cooked with minimal oil.",
        cover_image_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&auto=format&fit=crop&q=80",
        cuisine_types: ["North Indian", "Punjabi", "Healthy"],
        address: "Sector 62, Noida, Uttar Pradesh"
      },
      menu: [
        {
          id: "m_1",
          name: "Lunch & Dinner Delicacies",
          menu_items: [
            {
              id: "item_101",
              name: "Executive Veg Thali",
              description: "Wholesome meal with Paneer Masala, Dal Makhani, Dry Veg, Jeera Rice, 3 Butter Rotis, Salad, and Raita.",
              price: 150.00,
              is_available: true,
              stock_qty: 12,
              image_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80"
            },
            {
              id: "item_102",
              name: "Standard Veg Thali",
              description: "Daily simple meal with Aloo Gobhi, Yellow Dal Tadka, Steamed Rice, 3 Chapatis, and Salad.",
              price: 110.00,
              is_available: true,
              stock_qty: 4,
              image_url: "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=600&auto=format&fit=crop&q=80"
            },
            {
              id: "item_103",
              name: "Sweet Lassi",
              description: "Chilled sweet yogurt shake topped with dry fruits.",
              price: 35.00,
              is_available: true,
              stock_qty: 25,
              image_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80"
            }
          ]
        }
      ],
      rating: { average: 4.8, count: 128 },
      plans: [
        {
          id: "plan_101",
          name: "Standard Weekly Subscription",
          description: "Includes 1 standard Veg Thali daily (Lunch or Dinner) for 7 days.",
          price: 699.00,
          billing_cycle: "weekly"
        },
        {
          id: "plan_102",
          name: "Premium Monthly Subscription",
          description: "Includes 1 Executive Veg Thali daily (Lunch + Dinner optional) for 30 days.",
          price: 2499.00,
          billing_cycle: "monthly"
        }
      ]
    },
    "annapurna-gujarati-mess": {
      tenant: {
        id: "tenant_2",
        name: "Annapurna Gujarati Mess",
        slug: "annapurna-gujarati-mess",
        description: "Homestyle traditional Gujarati thalis. Specializing in light, wholesome, and nutritious Jain-friendly food options.",
        cover_image_url: "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=1200&auto=format&fit=crop&q=80",
        cuisine_types: ["Gujarati", "Jain", "Healthy"],
        address: "Kothrud, Pune, Maharashtra"
      },
      menu: [
        {
          id: "m_2",
          name: "Traditional Gujarati Menu",
          menu_items: [
            {
              id: "item_201",
              name: "Kathiyawadi Thali",
              description: "Ringan Bharthu, Sev Tamatar, Kadhi, Bajra Rotla, Khichdi, and Buttermilk.",
              price: 130.00,
              is_available: true,
              stock_qty: 5,
              image_url: "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=600&auto=format&fit=crop&q=80"
            }
          ]
        }
      ],
      rating: { average: 4.6, count: 94 },
      plans: [
        {
          id: "plan_201",
          name: "Basic Weekly Subscription",
          description: "Daily wholesome Gujarati thali for 7 days.",
          price: 650.00,
          billing_cycle: "weekly"
        }
      ]
    }
  };

  return dataset[slug] || dataset["dilli-rasoi-mess"];
}

export default async function MessPage({ params }: { params: { slug: string } }) {
  const data = await getMessData(params.slug)
  if (!data) notFound()

  const { tenant, menu, rating, plans } = data
  const coverFallback = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&auto=format&fit=crop&q=80"

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen space-y-12 animate-fade-in">
      {/* Cover & Header */}
      <section>
        <div className="w-full h-64 md:h-96 rounded-3xl overflow-hidden bg-gray-200 dark:bg-gray-800 relative mb-8 shadow-md">
          <img 
            src={tenant.cover_image_url || coverFallback} 
            alt={tenant.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex-grow space-y-2">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">{tenant.name}</h1>
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-2 flex items-center gap-1">
              <MapPin className="w-4.5 h-4.5 text-blue-500 shrink-0" /> {tenant.address}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {tenant.cuisine_types?.map((c: string) => (
                <Badge key={c} variant="secondary" className="px-3 py-1 text-xs font-semibold">{c}</Badge>
              ))}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 min-w-[140px] text-center flex flex-col justify-center shrink-0">
            <div className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center justify-center gap-1">
              <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" /> {rating.average.toFixed(1)}
            </div>
            <p className="text-gray-400 text-xs mt-1.5 font-medium">{rating.count} ratings</p>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-3">
        <h2 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-500" /> About the Mess
        </h2>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm sm:text-base">
          {tenant.description || "No description provided."}
        </p>
      </section>

      {/* Today's Menu */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b pb-4">
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2.5">
            🍲 Daily Menu
          </h2>
          <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900 px-3 py-1 font-semibold text-xs">
            Live Kitchen
          </Badge>
        </div>
        
        {menu.length === 0 ? (
          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-8 text-center text-gray-500 border border-gray-200 dark:border-gray-800">
            No active menu available right now. Please check back later.
          </div>
        ) : (
          <div className="space-y-10">
            {menu.map((m: any) => (
              <div key={m.id} className="space-y-6">
                <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300 border-l-4 border-blue-500 pl-3">{m.name}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {m.menu_items.map((item: any) => (
                    <MenuItemCard 
                      key={item.id} 
                      item={item} 
                      tenantId={tenant.id} 
                      tenantName={tenant.name} 
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Subscription Plans */}
      <section className="space-y-6">
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-blue-500" /> Subscription Memberships
        </h2>
        {plans.length === 0 ? (
          <p className="text-gray-500">No subscription plans available.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map((plan: any) => (
              <Card key={plan.id} className="flex flex-col border border-blue-100 dark:border-blue-900/40 bg-gradient-to-b from-blue-50/20 to-white dark:from-blue-950/10 dark:to-gray-900 hover:shadow-xl transition-all duration-300 rounded-3xl overflow-hidden">
                <CardHeader className="text-center pb-2 pt-6">
                  <h3 className="text-lg font-extrabold text-gray-950 dark:text-white">{plan.name}</h3>
                  <div className="mt-4 flex items-baseline justify-center gap-1.5">
                    <span className="text-3xl font-black text-gray-950 dark:text-white">₹{plan.price}</span>
                    <span className="text-gray-400 text-xs font-semibold uppercase">/{plan.billing_cycle === 'one_time' ? 'once' : plan.billing_cycle}</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow text-center mt-4 px-6">
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{plan.description}</p>
                </CardContent>
                <div className="p-6 border-t border-gray-100 dark:border-gray-800">
                  <Link href={`/checkout?plan=${plan.id}&tenant=${tenant.id}`} className="w-full block">
                    <Button className="w-full h-11 text-sm font-extrabold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 rounded-xl">
                      Subscribe Now
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Reviews */}
      <section className="pt-10 border-t border-gray-200 dark:border-gray-800 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Customer Reviews</h2>
            <p className="text-gray-400 text-xs mt-1">See what other food lovers say about {tenant.name}</p>
          </div>
          <Link href={`/mess/${tenant.slug}/review`}>
            <Button variant="outline" className="min-h-[40px] px-5 font-bold rounded-xl text-xs">
              Write a Review
            </Button>
          </Link>
        </div>
        <div className="bg-gray-50 dark:bg-gray-900/30 rounded-2xl p-8 text-center border border-gray-250/50 dark:border-gray-800 text-gray-500 text-sm leading-relaxed max-w-xl mx-auto">
          ⭐ No reviews yet. Be the first to try their meals and leave feedback!
        </div>
      </section>
    </div>
  )
}