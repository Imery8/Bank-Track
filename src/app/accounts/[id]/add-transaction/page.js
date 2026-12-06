'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Navigation from '@/components/layout/Navigation'
import TransactionForm from '@/components/forms/TransactionForm'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { getAccounts, createTransaction } from '@/lib/database'

export default function AddTransactionPage() {
  const params = useParams()
  const router = useRouter()
  const [account, setAccount] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadAccount = useCallback(async () => {
    try {
      const accounts = await getAccounts()
      const currentAccount = accounts.find(acc => acc.id === params.id)

      if (!currentAccount) {
        router.push('/accounts')
        return
      }

      setAccount(currentAccount)
    } catch (error) {
      console.error('Error loading account:', error)
    } finally {
      setLoading(false)
    }
  }, [params.id, router])

  useEffect(() => {
    loadAccount()
  }, [loadAccount])

  const handleAddTransaction = async (transactionData) => {
    try {
      await createTransaction(
        params.id,
        transactionData.amount,
        transactionData.type,
        transactionData.description,
        transactionData.date
      )
      router.push(`/accounts/${params.id}`)
    } catch (error) {
      throw error
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="flex h-64 flex-col items-center justify-center gap-3">
            <LoadingSpinner />
            <div className="text-sm text-gray-500">Loading...</div>
          </div>
        </div>
      </div>
    )
  }

  if (!account) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="py-12 text-center">
            <div className="mb-4 text-gray-500">Account not found.</div>
            <Link
              href="/accounts"
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Back to Accounts
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const balanceColor = account.current_balance >= 0 ? 'text-green-600' : 'text-red-600'

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
        <Link
          href={`/accounts/${account.id}`}
          className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          Back to {account.name}
        </Link>

        <div className="mb-6 flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-600" aria-hidden="true">
            {account.name.trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold text-gray-900">{account.name}</h1>
            <p className="text-sm text-gray-500">Current Balance</p>
          </div>
          <p className={`text-2xl font-bold ${balanceColor}`}>
            {formatCurrency(account.current_balance)}
          </p>
        </div>

        <TransactionForm
          onSubmit={handleAddTransaction}
          accountName={account.name}
        />
      </div>
    </div>
  )
}
