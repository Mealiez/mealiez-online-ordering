import React from 'react'
import MessCard from '@/components/marketplace/MessCard'
import SearchBar from './SearchBar'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MapPin, X, Utensils, Compass } from 'lucide-react'

export const revalidate = 0 // Search page should not be statically cached in SSG, relies on dynamic params

async function getMesses(searchParams: any) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const qs = new URLSearchParams(searchParams || {}).toString()
  
  try {
    const res = await fetch(`${appUrl}/api/v1/marketplace?${qs}`, {
      next: { revalidate: 60 } 
    })
    if (!res.ok) return { data: [], meta: {} }
    return await res.json()
  } catch (e) {
    // Fallback to local mock data if fetch fails (during local development / offline demo)
    return {
      data: [
        {
          id: "tenant_1",
          name: "Dilli Rasoi Mess",
          slug: "dilli-rasoi-mess",
          description: "Authentic Delhi-style North Indian meals. Fresh rotis, aromatic dals, paneer specials and rich gravies cooked with minimal oil.",
          cover_image_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80",
          cuisine_types: ["North Indian", "Punjabi", "Healthy"],
          plans: [{ price: 2499, billing_cycle: "monthly" }],
          rating: { average: 4.8, count: 128 },
          address: "Sector 62, Noida, Uttar Pradesh"
        },
        {
          id: "tenant_2",
          name: "Annapurna Gujarati Mess",
          slug: "annapurna-gujarati-mess",
          description: "Homestyle traditional Gujarati thalis. Specializing in light, wholesome, and nutritious Jain-friendly food options.",
          cover_image_url: "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=600&auto=format&fit=crop&q=80",
          cuisine_types: ["Gujarati", "Jain", "Healthy"],
          plans: [{ price: 650, billing_cycle: "weekly" }],
          rating: { average: 4.6, count: 94 },
          address: "Kothrud, Pune, Maharashtra"
        },
        {
          id: "tenant_3",
          name: "Malabar Kitchen Mess",
          slug: "malabar-kitchen-mess",
          description: "Spicy and savory traditional South Indian meals. Feast on aromatic parotta, biryanis, and homestyle fish curry.",
          cover_image_url: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=600&auto=format&fit=crop&q=80",
          cuisine_types: ["South Indian", "Non-Veg"],
          plans: [{ price: 2799, billing_cycle: "monthly" }],
          rating: { average: 4.5, count: 67 },
          address: "Indiranagar, Bengaluru, Karnataka"
        }
      ],
      meta: { page: 1, total_pages: 1 }
    }
  }
}

export default async function MarketplacePage({ searchParams }: { searchParams: any }) {
  const { data: messes, meta } = await getMesses(searchParams)
  
  const currentPage = meta.page || 1
  const totalPages = meta.total_pages || 1

  // Extract search queries for displaying active badges
  const activeQuery = searchParams.q
  const activeCuisines = searchParams.cuisine?.split(',').filter(Boolean) || []
  const hasGeo = searchParams.lat && searchParams.lng

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen space-y-8 animate-fade-in">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-xl text-center sm:text-left">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/4 bottom-0 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-4">
          <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 font-semibold px-3 py-1">
            ✨ Wholesome Daily Catering
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-200">
            Discover Premium Messes
          </h1>
          <p className="text-gray-300 text-base sm:text-lg leading-relaxed max-w-lg">
            Find and subscribe to high-quality daily meal services nearby. Fresh ingredients, customized schedules, and digital thali checkouts.
          </p>
        </div>
      </div>
      
      <SearchBar />

      {/* Active Filters Panel */}
      {(activeQuery || activeCuisines.length > 0 || hasGeo) && (
        <div className="flex flex-wrap items-center gap-2 p-4 bg-gray-50 dark:bg-gray-900 border dark:border-gray-800 rounded-2xl">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">Active Filters:</span>
          
          {activeQuery && (
            <Badge variant="secondary" className="gap-1 px-3 py-1 text-xs">
              Search: "{activeQuery}"
              <Link href={`/marketplace?${new URLSearchParams({ ...searchParams, q: '' }).toString()}`}>
                <X className="w-3 h-3 hover:text-red-500 transition-colors" />
              </Link>
            </Badge>
          )}

          {activeCuisines.map((c: string) => (
            <Badge key={c} variant="secondary" className="gap-1 px-3 py-1 text-xs">
              Cuisine: {c}
              <Link href={`/marketplace?${new URLSearchParams({ 
                ...searchParams, 
                cuisine: activeCuisines.filter((x: string) => x !== c).join(',') 
              }).toString()}`}>
                <X className="w-3 h-3 hover:text-red-500 transition-colors" />
              </Link>
            </Badge>
          ))}

          {hasGeo && (
            <Badge variant="secondary" className="gap-1 px-3 py-1 text-xs bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
              📍 Custom Location Area
              <Link href={`/marketplace?${new URLSearchParams({ 
                ...searchParams, 
                lat: '', 
                lng: '', 
                radius_km: '' 
              }).toString()}`}>
                <X className="w-3 h-3 hover:text-red-500 transition-colors" />
              </Link>
            </Badge>
          )}

          <Link href="/marketplace" className="text-xs text-red-500 hover:underline font-bold ml-auto shrink-0">
            Clear All Filters
          </Link>
        </div>
      )}

      {/* Messes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {messes.length === 0 ? (
          <div className="col-span-full py-24 flex flex-col items-center justify-center text-center max-w-md mx-auto">
            <div className="p-5 rounded-full bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 mb-6 shadow-inner">
              <Compass className="w-12 h-12 animate-pulse" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">No Messes Found</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-6">
              We couldn't find any meal services matching your current filters. Try removing some parameters or search in a different locality.
            </p>
            <Link href="/marketplace">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold">
                Reset Filters
              </Button>
            </Link>
          </div>
        ) : (
          messes.map((mess: any) => (
            <MessCard key={mess.id} tenant={mess} />
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 py-8 border-t border-gray-200 dark:border-gray-800">
          {currentPage > 1 ? (
            <Link href={`/marketplace?${new URLSearchParams({...searchParams, page: String(currentPage - 1)}).toString()}`}>
              <Button variant="outline" className="min-h-[44px] px-6">Previous</Button>
            </Link>
          ) : (
            <Button variant="outline" className="min-h-[44px] px-6 opacity-50 cursor-not-allowed" disabled>Previous</Button>
          )}
          
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Page {currentPage} of {totalPages}
          </span>
          
          {currentPage < totalPages ? (
            <Link href={`/marketplace?${new URLSearchParams({...searchParams, page: String(currentPage + 1)}).toString()}`}>
              <Button variant="outline" className="min-h-[44px] px-6">Next</Button>
            </Link>
          ) : (
            <Button variant="outline" className="min-h-[44px] px-6 opacity-50 cursor-not-allowed" disabled>Next</Button>
          )}
        </div>
      )}
    </div>
  )
}