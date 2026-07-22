import React from 'react'
import Link from 'next/link'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, MapPin, ChevronRight } from 'lucide-react'

interface MessCardProps {
  tenant: {
    id: string
    name: string
    slug: string
    description?: string
    cover_image_url?: string
    cuisine_types?: string[]
    plans?: any[]
    rating?: { average: number; count: number }
    address?: string
  }
}

export default function MessCard({ tenant }: MessCardProps) {
  const cheapestPlan = tenant.plans?.reduce((min, p) => p.price < min.price ? p : min, tenant.plans[0])
  const ratingAvg = tenant.rating?.average || 0
  const ratingCount = tenant.rating?.count || 0
  const fallbackImage = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80"

  return (
    <Card className="flex flex-col overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 group">
      {/* Cover Image Frame */}
      <div className="relative h-48 bg-gray-100 dark:bg-gray-800 overflow-hidden">
        <img 
          src={tenant.cover_image_url || fallbackImage} 
          alt={tenant.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
        />
        {ratingCount > 0 && (
          <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md text-gray-900 px-2.5 py-1 rounded-xl text-xs font-black shadow-lg flex items-center gap-1 border border-white/10">
            <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400 shrink-0" />
            {ratingAvg.toFixed(1)} <span className="text-gray-400 font-normal">({ratingCount})</span>
          </div>
        )}
      </div>

      <CardHeader className="pb-2 pt-5">
        <h3 className="text-xl font-bold line-clamp-1 text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {tenant.name}
        </h3>
        {tenant.address && (
          <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-1 truncate">
            <MapPin className="w-3 h-3 text-blue-500 shrink-0" /> {tenant.address}
          </p>
        )}
        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mt-2 leading-relaxed">
          {tenant.description || "Fresh and nutritious home-style daily meal delivery services."}
        </p>
      </CardHeader>

      <CardContent className="flex-grow pb-3 pt-2">
        <div className="flex flex-wrap gap-1.5 mb-4">
          {(tenant.cuisine_types || []).slice(0, 3).map((c: string) => (
            <Badge key={c} variant="secondary" className="font-semibold text-[10px] py-0.5 px-2">
              {c}
            </Badge>
          ))}
        </div>
      </CardContent>

      <CardFooter className="pb-5 pt-2 border-t border-gray-100 dark:border-gray-800/80 bg-gray-50/50 dark:bg-gray-950/20 px-6">
        <div className="flex items-center justify-between w-full gap-4">
          {cheapestPlan ? (
            <div>
              <p className="text-[9px] text-gray-400 uppercase font-bold tracking-wider">Starts at</p>
              <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200">
                ₹{cheapestPlan.price} <span className="text-gray-400 text-[10px] font-normal">/{cheapestPlan.billing_cycle === 'one_time' ? 'meal' : cheapestPlan.billing_cycle}</span>
              </p>
            </div>
          ) : (
            <div className="h-8" />
          )}

          <Link href={`/mess/${tenant.slug}`} className="shrink-0">
            <Button size="sm" className="h-9 px-4 font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md flex items-center gap-1 group-hover:scale-102 transition">
              View Mess <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </CardFooter>
    </Card>
  )
}
