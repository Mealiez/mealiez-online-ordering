import React from 'react'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'

export const revalidate = 30 // SSR cache configuration for SEO and speed

async function getMessData(slug: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!, 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const { data: tenantRef } = await supabase.from('tenants').select('id').eq('slug', slug).single()
  
  if (!tenantRef) return null

  const res = await fetch(`${appUrl}/api/v1/marketplace/${tenantRef.id}`, {
    next: { revalidate: 30 }
  })
  if (!res.ok) return null
  return await res.json()
}

export default async function MessPage({ params }: { params: { slug: string } }) {
  const data = await getMessData(params.slug)
  if (!data) notFound()

  const { tenant, menu, rating, plans } = data

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen space-y-12">
      {/* Cover & Header */}
      <section>
        <div className="w-full h-64 md:h-96 rounded-2xl overflow-hidden bg-gray-200 dark:bg-gray-800 relative mb-8 shadow-sm">
          <img 
            src={tenant.cover_image_url || '/placeholder-mess.jpg'} 
            alt={tenant.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex-grow">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">{tenant.name}</h1>
            <p className="text-lg text-gray-500 dark:text-gray-400 mt-2 flex items-center">
              📍 {tenant.address}
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              {tenant.cuisine_types?.map((c: string) => (
                <Badge key={c} variant="secondary" className="px-3 py-1 text-sm font-medium">{c}</Badge>
              ))}
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 min-w-[140px] text-center md:text-right flex flex-col justify-center">
            <div className="text-4xl font-extrabold text-gray-900 dark:text-white">
              <span className="text-yellow-400">★</span> {rating.average.toFixed(1)}
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{rating.count} ratings</p>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">About the Mess</h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed max-w-4xl text-lg">
          {tenant.description || "No description provided."}
        </p>
      </section>

      {/* Today's Menu */}
      <section>
        <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white flex items-center">
          Today's Menu <span className="ml-3 text-sm font-medium bg-green-100 text-green-700 px-3 py-1 rounded-full">Live</span>
        </h2>
        {menu.length === 0 ? (
          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-8 text-center text-gray-500 border border-gray-200 dark:border-gray-800">
            No active menu available right now. Please check back later.
          </div>
        ) : (
          <div className="space-y-10">
            {menu.map((m: any) => (
              <div key={m.id}>
                <h3 className="text-xl font-semibold mb-6 pb-2 border-b">{m.name}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {m.menu_items.map((item: any) => (
                    <Card key={item.id} className="overflow-hidden flex flex-col hover:shadow-md transition">
                      {item.image_url && (
                        <div className="h-40 bg-gray-100 dark:bg-gray-800">
                          <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <CardHeader className="p-5 pb-3">
                        <h4 className="font-bold text-lg leading-tight text-gray-900 dark:text-white">{item.name}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-1">{item.description}</p>
                      </CardHeader>
                      <CardContent className="p-5 pt-0 flex justify-between items-center mt-auto">
                        <span className="font-extrabold text-xl text-gray-900 dark:text-white">₹{item.price}</span>
                        {!item.is_available && <Badge variant="destructive" className="font-medium">Sold out</Badge>}
                        {item.is_available && item.stock_qty !== null && item.stock_qty <= 5 && (
                          <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50 font-medium">
                            Only {item.stock_qty} left
                          </Badge>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Subscription Plans */}
      <section>
        <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Subscription Plans</h2>
        {plans.length === 0 ? (
          <p className="text-gray-500">No subscription plans available.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map((plan: any) => (
              <Card key={plan.id} className="flex flex-col border-blue-100 dark:border-blue-900/50 bg-gradient-to-b from-blue-50/50 to-white dark:from-blue-900/10 dark:to-gray-800 hover:shadow-lg transition">
                <CardHeader className="text-center pb-2">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">{plan.name}</h3>
                  <div className="mt-4 flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-extrabold text-gray-900 dark:text-white">₹{plan.price}</span>
                    <span className="text-gray-500 font-medium">/{plan.billing_cycle}</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow text-center mt-4">
                  <p className="text-gray-600 dark:text-gray-300 font-medium">{plan.description}</p>
                </CardContent>
                <div className="p-6 pt-0">
                  <Link href={`/checkout?plan=${plan.id}&tenant=${tenant.id}`} className="w-full block">
                    <Button className="w-full h-12 text-lg font-semibold shadow-md bg-blue-600 hover:bg-blue-700">Subscribe Now</Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Reviews */}
      <section className="pt-10 border-t border-gray-200 dark:border-gray-800">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Reviews & Ratings</h2>
            <p className="text-gray-500 mt-1">See what others are saying about {tenant.name}</p>
          </div>
          <Link href={`/mess/${tenant.slug}/review`}>
            <Button variant="outline" className="min-h-[44px] px-6 font-medium">Write a Review</Button>
          </Link>
        </div>
        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-8 text-center border border-gray-200 dark:border-gray-800 text-gray-500">
          Reviews section coming soon. Be the first to try and review!
        </div>
      </section>
    </div>
  )
}