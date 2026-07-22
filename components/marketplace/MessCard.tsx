import React from 'react'
import Link from 'next/link'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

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
  }
}

export default function MessCard({ tenant }: MessCardProps) {
  const cheapestPlan = tenant.plans?.reduce((min, p) => p.price < min.price ? p : min, tenant.plans[0])
  const ratingAvg = tenant.rating?.average || 0
  const ratingCount = tenant.rating?.count || 0

  return (
    <Card className="flex flex-col overflow-hidden hover:shadow-xl transition-shadow duration-300 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      <div className="relative h-48 bg-gray-200 dark:bg-gray-700">
        <img 
          src={tenant.cover_image_url || '/placeholder-mess.jpg'} 
          alt={tenant.name} 
          className="w-full h-full object-cover" 
        />
        {ratingCount > 0 && (
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-gray-900 px-2 py-1 rounded-md text-sm font-bold shadow-sm flex items-center">
            ⭐ {ratingAvg.toFixed(1)} <span className="text-gray-500 font-normal ml-1">({ratingCount})</span>
          </div>
        )}
      </div>
      <CardHeader className="pb-3">
        <h3 className="text-xl font-bold line-clamp-1 text-gray-900 dark:text-gray-100">{tenant.name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{tenant.description}</p>
      </CardHeader>
      <CardContent className="flex-grow pb-3">
        <div className="flex flex-wrap gap-2 mb-4">
          {(tenant.cuisine_types || []).slice(0, 3).map((c: string) => (
            <Badge key={c} variant="secondary" className="font-medium text-xs py-1 px-2">{c}</Badge>
          ))}
        </div>
        {cheapestPlan && (
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Starts at ₹{cheapestPlan.price} / <span className="text-gray-500 font-normal">{cheapestPlan.billing_cycle}</span>
          </p>
        )}
      </CardContent>
      <CardFooter>
        <Link href={`/mess/${tenant.slug}`} className="w-full">
          <Button className="w-full h-11 font-medium" variant="default">View Mess</Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
