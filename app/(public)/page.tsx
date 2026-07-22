import React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import MessCard from '@/components/marketplace/MessCard'

export const revalidate = 60 // ISR caching for 60 seconds

async function getFeaturedMesses() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  try {
    const res = await fetch(`${appUrl}/api/v1/marketplace?page_size=6`, { 
      next: { revalidate: 60 }
    })
    if (!res.ok) return []
    const data = await res.json()
    return data.data || []
  } catch (err) {
    return []
  }
}

export default async function LandingPage() {
  const featuredMesses = await getFeaturedMesses()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Hero Section */}
      <section className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-800 py-20 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Find Your Perfect Mess
          </h1>
          <p className="text-lg md:text-2xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Discover, compare, and subscribe to the best student messes and tiffin services in your city.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8 max-w-md mx-auto sm:max-w-none">
            <Link href="/marketplace" className="w-full sm:w-auto">
              <Button size="lg" className="w-full h-14 px-8 text-lg font-medium shadow-md">Browse Messes</Button>
            </Link>
            <Link href="/register" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full h-14 px-8 text-lg font-medium">Register Your Mess</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Messes */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-3xl font-bold tracking-tight">Featured Messes</h2>
          <Link href="/marketplace" className="text-blue-600 font-medium hover:underline hidden sm:block">View all →</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredMesses.map((mess: any) => (
            <MessCard key={mess.id} tenant={mess} />
          ))}
        </div>
        <div className="mt-8 text-center sm:hidden">
          <Link href="/marketplace" className="text-blue-600 font-medium hover:underline">View all messes →</Link>
        </div>
      </section>

      {/* How it Works */}
      <section className="bg-white dark:bg-gray-800 py-20 px-4 border-y border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-16 tracking-tight">How it works</h2>
          <div className="grid md:grid-cols-3 gap-12">
            <div className="space-y-6">
              <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center text-3xl mx-auto font-extrabold shadow-sm">1</div>
              <h3 className="text-xl font-bold">Discover</h3>
              <p className="text-gray-500 dark:text-gray-400">Find messes near you filtering by cuisine, ratings, and price to match your exact taste.</p>
            </div>
            <div className="space-y-6">
              <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center text-3xl mx-auto font-extrabold shadow-sm">2</div>
              <h3 className="text-xl font-bold">Subscribe</h3>
              <p className="text-gray-500 dark:text-gray-400">Pick a daily, weekly, or monthly plan that fits your schedule and budget perfectly.</p>
            </div>
            <div className="space-y-6">
              <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center text-3xl mx-auto font-extrabold shadow-sm">3</div>
              <h3 className="text-xl font-bold">Eat</h3>
              <p className="text-gray-500 dark:text-gray-400">Enjoy seamless, cash-free ordering every day with live order statuses and notifications.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-4 max-w-7xl mx-auto text-center">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-12">
          <div className="space-y-2">
            <p className="text-5xl font-extrabold text-blue-600 dark:text-blue-500">500+</p>
            <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">Active Messes</p>
          </div>
          <div className="space-y-2">
            <p className="text-5xl font-extrabold text-blue-600 dark:text-blue-500">12</p>
            <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">Cities Covered</p>
          </div>
          <div className="space-y-2">
            <p className="text-5xl font-extrabold text-blue-600 dark:text-blue-500">50k+</p>
            <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">Happy Members</p>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-300 py-12 px-4 text-center">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm">© 2026 Mealiez Online Ordering. All rights reserved.</p>
          <div className="flex gap-6 text-sm">
            <Link href="/terms" className="hover:text-white transition">Terms</Link>
            <Link href="/privacy" className="hover:text-white transition">Privacy</Link>
            <Link href="/contact" className="hover:text-white transition">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}