"use client"

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getClientUser } from '@/lib/auth/client-session'
import { createClient } from '@supabase/supabase-js'

export default function CreateBusinessPage() {
  const router = useRouter()
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const [orgName, setOrgName] = useState('')
  const [plan, setPlan] = useState('free')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function checkAuth() {
      const user = await getClientUser()
      if (!user) {
        router.push('/login')
      } else {
        setIsCheckingAuth(false)
      }
    }
    checkAuth()
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      // Need token for auth. In client side we can get session from supabase
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) throw new Error("Not authenticated")

      const res = await fetch('/api/v1/auth/onboard-owner', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ org_name: orgName, plan })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || data.error || 'Failed to onboard tenant')
      }

      if (data.force_session_refresh) {
        await supabase.auth.refreshSession()
      }

      if (data.redirect_to) {
        window.location.href = data.redirect_to
      }
    } catch (err: any) {
      setError(err.message)
      setIsSubmitting(false)
    }
  }

  if (isCheckingAuth) {
    return <div className="p-10 text-center">Loading...</div>
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mt-20">
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Setup your Mess</h1>
      
      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Organization / Mess Name *
          </label>
          <input 
            type="text" 
            required 
            value={orgName}
            onChange={e => setOrgName(e.target.value)}
            placeholder="e.g. Grandma's Kitchen"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-700"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Select SaaS Plan
          </label>
          <div className="grid gap-4">
            <label className={`border rounded-lg p-4 cursor-pointer transition ${plan === 'free' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'}`}>
              <div className="flex items-center">
                <input 
                  type="radio" 
                  name="plan" 
                  value="free"
                  checked={plan === 'free'}
                  onChange={() => setPlan('free')}
                  className="mr-3"
                />
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">Free Plan</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Basic features to get you started</p>
                </div>
              </div>
            </label>
            
            <label className={`border rounded-lg p-4 cursor-pointer transition ${plan === 'basic' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'}`}>
              <div className="flex items-center">
                <input 
                  type="radio" 
                  name="plan" 
                  value="basic"
                  checked={plan === 'basic'}
                  onChange={() => setPlan('basic')}
                  className="mr-3"
                />
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">Basic Plan</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Perfect for growing messes</p>
                </div>
              </div>
            </label>

            <label className={`border rounded-lg p-4 cursor-pointer transition ${plan === 'pro' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'}`}>
              <div className="flex items-center">
                <input 
                  type="radio" 
                  name="plan" 
                  value="pro"
                  checked={plan === 'pro'}
                  onChange={() => setPlan('pro')}
                  className="mr-3"
                />
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">Pro Plan</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Advanced features and analytics</p>
                </div>
              </div>
            </label>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting || !orgName.trim()}
          className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition disabled:opacity-50 mt-4"
        >
          {isSubmitting ? 'Creating Business...' : 'Create Business'}
        </button>
      </form>
    </div>
  )
}