"use client"

import React, { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const AVAILABLE_CUISINES = ['North Indian', 'South Indian', 'Gujarati', 'Jain', 'Non-Veg', 'Healthy', 'Punjabi', 'Bengali']

export default function SearchBar() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [q, setQ] = useState(searchParams.get('q') || '')
  const [cuisines, setCuisines] = useState<string[]>(searchParams.get('cuisine')?.split(',').filter(Boolean) || [])
  const [isLocating, setIsLocating] = useState(false)

  const applySearch = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString())
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null) params.delete(k)
      else params.set(k, v)
    })
    // Reset to page 1 on new search filters
    params.set('page', '1')
    router.push(`/marketplace?${params.toString()}`)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    applySearch({ q: q || null, cuisine: cuisines.length ? cuisines.join(',') : null })
  }

  const handleLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser')
      return
    }
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false)
        applySearch({
          lat: position.coords.latitude.toString(),
          lng: position.coords.longitude.toString(),
          radius_km: '10' // default radius search 10km
        })
      },
      () => {
        setIsLocating(false)
        alert('Unable to retrieve your location')
      }
    )
  }

  const toggleCuisine = (c: string) => {
    const newCuisines = cuisines.includes(c) ? cuisines.filter(x => x !== c) : [...cuisines, c]
    setCuisines(newCuisines)
    applySearch({ cuisine: newCuisines.length ? newCuisines.join(',') : null })
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mb-8 space-y-5">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <input 
          type="text"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search messes by name..."
          className="flex-grow px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 min-h-[44px] dark:bg-gray-900 dark:border-gray-700"
        />
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={handleLocation} disabled={isLocating} className="h-11 px-4 w-full sm:w-auto font-medium">
            {isLocating ? '📍 Locating...' : '📍 Use My Location'}
          </Button>
          <Button type="submit" className="h-11 px-6 w-full sm:w-auto font-medium">Search</Button>
        </div>
      </form>

      <div>
        <p className="text-sm text-gray-500 mb-3 font-medium">Filter by Cuisine:</p>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_CUISINES.map(c => {
            const active = cuisines.includes(c)
            return (
              <Badge 
                key={c}
                variant={active ? 'default' : 'outline'}
                className="cursor-pointer py-2 px-4 min-h-[44px] flex items-center justify-center text-sm transition-colors hover:opacity-80"
                onClick={() => toggleCuisine(c)}
              >
                {c}
              </Badge>
            )
          })}
        </div>
      </div>
    </div>
  )
}
