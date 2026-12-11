"use client"

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function PathChooser() {
  const router = useRouter()
  const [step, setStep] = useState<'path_choice' | 'filling_form' | 'submitting' | 'success'>('path_choice')
  const [chosenPath, setChosenPath] = useState<'owner' | 'consumer' | null>(null)
  
  const [form, setForm] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: ''
  })
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleChoice = (path: 'owner' | 'consumer') => {
    setChosenPath(path)
    setStep('filling_form')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)
    setStep('submitting')

    try {
      const endpoint = chosenPath === 'owner' 
        ? '/api/v1/auth/register/owner' 
        : '/api/v1/auth/register/consumer'

      const body = chosenPath === 'owner'
        ? { email: form.email, password: form.password, full_name: form.full_name }
        : { email: form.email, password: form.password, full_name: form.full_name, phone: form.phone }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      const data = await res.json()

      if (!res.ok) {
        if (res.status === 409 || data.error === 'EMAIL_IN_USE') {
          throw new Error('Email is already in use. Please log in.')
        }
        if (res.status === 400) {
          throw new Error('Validation failed. Please check your inputs.')
        }
        throw new Error(data.message || data.error || 'Registration failed')
      }

      setStep('success')
      if (data.redirect_to) {
        router.push(data.redirect_to)
      }
    } catch (err: any) {
      setError(err.message)
      setStep('filling_form')
    } finally {
      setIsLoading(false)
    }
  }

  if (step === 'path_choice') {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-center mb-10 text-gray-800 dark:text-gray-100">How would you like to use Mealiez?</h1>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Card 1: Owner */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-8 hover:shadow-lg transition flex flex-col items-center text-center bg-white dark:bg-gray-800">
            <div className="text-6xl mb-4">🏪</div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900 dark:text-gray-100">Register My Mess</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 flex-grow">
              List your mess, manage orders, grow your business
            </p>
            <button 
              onClick={() => handleChoice('owner')}
              className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
            >
              Register as Mess Owner
            </button>
          </div>

          {/* Card 2: Consumer */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-8 hover:shadow-lg transition flex flex-col items-center text-center bg-white dark:bg-gray-800">
            <div className="text-6xl mb-4">🎓</div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-900 dark:text-gray-100">Looking for Food</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 flex-grow">
              Discover nearby messes, subscribe to meal plans
            </p>
            <button 
              onClick={() => handleChoice('consumer')}
              className="w-full py-3 px-6 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition"
            >
              Find Meals
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mt-10">
      <button 
        onClick={() => { setStep('path_choice'); setChosenPath(null); setError(null) }}
        className="text-sm text-gray-500 hover:text-gray-800 dark:hover:text-gray-300 mb-6 flex items-center"
      >
        ← Back to choices
      </button>

      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
        {chosenPath === 'owner' ? 'Register as Mess Owner' : 'Register for Meals'}
      </h2>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
          <input 
            type="text" 
            required 
            value={form.full_name}
            onChange={e => setForm({...form, full_name: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-700"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
          <input 
            type="email" 
            required 
            value={form.email}
            onChange={e => setForm({...form, email: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-700"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
          <input 
            type="password" 
            required 
            minLength={8}
            value={form.password}
            onChange={e => setForm({...form, password: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-700"
          />
        </div>

        {chosenPath === 'consumer' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone (Optional)</label>
            <input 
              type="tel" 
              value={form.phone}
              onChange={e => setForm({...form, phone: e.target.value})}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-700"
            />
          </div>
        )}

        <button 
          type="submit" 
          disabled={isLoading || step === 'submitting'}
          className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition disabled:opacity-50 mt-6"
        >
          {isLoading ? 'Registering...' : 'Register'}
        </button>
      </form>
    </div>
  )
}