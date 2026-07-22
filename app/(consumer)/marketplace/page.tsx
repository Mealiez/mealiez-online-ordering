import React from 'react'
import MessCard from '@/components/marketplace/MessCard'
import SearchBar from './SearchBar'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export const revalidate = 0 // Search page should not be statically cached in SSG, relies on dynamic params

async function getMesses(searchParams: any) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const qs = new URLSearchParams(searchParams || {}).toString()
  
  try {
    // Next.js fetch cache leverages the NFR-SCALE-3 API headers automatically
    const res = await fetch(`${appUrl}/api/v1/marketplace?${qs}`, {
      next: { revalidate: 60 } 
    })
    if (!res.ok) return { data: [], meta: {} }
    return await res.json()
  } catch (e) {
    return { data: [], meta: {} }
  }
}

export default async function MarketplacePage({ searchParams }: { searchParams: any }) {
  const { data: messes, meta } = await getMesses(searchParams)
  
  const currentPage = meta.page || 1
  const totalPages = meta.total_pages || 1

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 min-h-screen">
      <h1 className="text-3xl font-extrabold mb-8 tracking-tight text-gray-900 dark:text-gray-100">
        Discover Messes
      </h1>
      
      <SearchBar />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {messes.length === 0 ? (
          <div className="col-span-full py-24 flex flex-col items-center justify-center text-center">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">No messes found</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-sm">
              We couldn't find any messes matching your current filters. Try removing some filters or searching in a different area.
            </p>
          </div>
        ) : (
          messes.map((mess: any) => (
            <MessCard key={mess.id} tenant={mess} />
          ))
        )}
      </div>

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