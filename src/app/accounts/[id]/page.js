'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Navigation from '@/components/layout/Navigation'
import TransactionList from '@/components/ui/TransactionList'
import TransactionForm from '@/components/forms/TransactionForm'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { getAccounts, getTransactions, createTransaction } from '@/lib/database'

export default function AccountDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [account, setAccount] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)

  const loadAccountData = useCallback(async () => {
    try {
      const [accountsData, transactionsData] = await Promise.all([
        getAccounts(),
        getTransactions(params.id)
      ])

      const currentAccount = accountsData.find(acc => acc.id === params.id)
      if (!currentAccount) {
        router.push('/accounts')
        return
      }

      setAccount(currentAccount)
      setTransactions(transactionsData)
    } catch (error) {
      console.error('Error loading account data:', error)
    } finally {
      setLoading(false)
    }
  }, [params.id, router])

  useEffect(() => {
    loadAccountData()
  }, [loadAccountData])

  const handleAddTransaction = async (transactionData) => {
    try {
      await createTransaction(
        params.id,
        transactionData.amount,
        transactionData.type,
        transactionData.description,
        transactionData.date
      )
      await loadAccountData()
      setShowAddForm(false)
    } catch (error) {
      throw error
    }
  }

  const handleTransactionDeleted = () => {
    loadAccountData()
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
            <div className="text-sm text-gray-500">Loading account...</div>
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

  const balanceColor = account.current_balance >= 0 ? 'text-white' : 'text-red-200'

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <Link
          href="/accounts"
          className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          Back to Accounts
        </Link>

        <div className="mb-6 rounded-3xl bg-blue-600 p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold">{account.name}</h1>
              <p className="text-sm text-blue-100">
                Initial Balance: {formatCurrency(account.initial_balance)}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-sm font-medium text-blue-100">Current Balance</p>
              <p className={`text-4xl font-bold tracking-tight ${balanceColor}`}>
                {formatCurrency(account.current_balance)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:flex">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 transition-colors hover:bg-blue-50"
            >
              {showAddForm ? 'Cancel' : 'Add Transaction'}
            </button>
            <Link
              href={`/accounts/${account.id}/add-transaction`}
              className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-white/20"
            >
              Quick Add
            </Link>
          </div>
        </div>

        {showAddForm && (
          <div className="mb-6">
            <TransactionForm
              onSubmit={handleAddTransaction}
              accountName={account.name}
            />
          </div>
        )}

        <div className="rounded-2xl border border-gray-200 bg-white px-5 pb-2 pt-5 shadow-sm sm:px-6">
          <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-gray-900">
            Transaction History
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
              {transactions.length}
            </span>
          </h2>
          <TransactionList
            transactions={transactions}
            onTransactionDeleted={handleTransactionDeleted}
          />
        </div>
      </div>
    </div>
  )
}
