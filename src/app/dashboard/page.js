'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Navigation from '@/components/layout/Navigation'
import AccountCard from '@/components/ui/AccountCard'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import TransactionIcon from '@/components/ui/TransactionIcon'
import { getAccounts, getTransactions } from '@/lib/database'

export default function Dashboard() {
  const [accounts, setAccounts] = useState([])
  const [recentTransactions, setRecentTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalBalance: 0,
    accountCount: 0,
    recentTransactionCount: 0
  })

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const accountsData = await getAccounts()
      setAccounts(accountsData)

      // Get recent transactions from all accounts
      const allTransactions = []
      for (const account of accountsData) {
        const transactions = await getTransactions(account.id)
        const transactionsWithAccount = transactions.map(t => ({
          ...t,
          accountName: account.name
        }))
        allTransactions.push(...transactionsWithAccount)
      }

      // Sort by date and get most recent 10
      const sortedTransactions = allTransactions.sort((a, b) => {
        const dateA = new Date(`${a.transaction_date}T${a.created_at.split('T')[1]}`)
        const dateB = new Date(`${b.transaction_date}T${b.created_at.split('T')[1]}`)
        return dateB - dateA
      }).slice(0, 10)

      setRecentTransactions(sortedTransactions)

      // Calculate stats
      const totalBalance = accountsData.reduce((sum, account) => sum + parseFloat(account.current_balance), 0)
      setStats({
        totalBalance,
        accountCount: accountsData.length,
        recentTransactionCount: allTransactions.length
      })

    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const formatDate = (dateString) => {
    // Parse the date as local date to avoid timezone offset issues
    const [year, month, day] = dateString.split('-')
    const date = new Date(year, month - 1, day)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="flex h-64 flex-col items-center justify-center gap-3">
            <LoadingSpinner />
            <div className="text-sm text-gray-500">Loading dashboard...</div>
          </div>
        </div>
      </div>
    )
  }

  const totalBalanceColor = stats.totalBalance >= 0 ? 'text-white' : 'text-red-200'

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <h1 className="mb-5 text-2xl font-bold text-gray-900">Dashboard</h1>

        {/* Balance overview */}
        <div className="mb-8 rounded-3xl bg-blue-600 p-6 text-white shadow-sm sm:p-8">
          <p className="text-sm font-medium text-blue-100">Total Balance</p>
          <p className={`mt-1 text-4xl font-bold tracking-tight sm:text-5xl ${totalBalanceColor}`}>
            {formatCurrency(stats.totalBalance)}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:max-w-md">
            <div className="rounded-2xl bg-white/10 px-4 py-3">
              <p className="text-xs font-medium text-blue-100">Accounts</p>
              <p className="text-xl font-bold">{stats.accountCount}</p>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3">
              <p className="text-xs font-medium text-blue-100">Total Transactions</p>
              <p className="text-xl font-bold">{stats.recentTransactionCount}</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/accounts"
              className="rounded-xl bg-white px-5 py-3 text-center font-semibold text-blue-700 transition-colors hover:bg-blue-50"
            >
              Manage Accounts
            </Link>
            {accounts.length > 0 && (
              <div className="relative">
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      window.location.href = `/accounts/${e.target.value}/add-transaction`
                    }
                  }}
                  className="w-full appearance-none rounded-xl border border-white/30 bg-white/10 py-3 pl-5 pr-10 font-semibold text-white transition-colors hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white sm:w-auto"
                  defaultValue=""
                >
                  <option value="" disabled>Quick Transaction</option>
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id} className="text-gray-900">
                      Add to {account.name}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                  <svg className="h-4 w-4 text-blue-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Accounts Overview */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Your Accounts</h2>
              <Link
                href="/accounts"
                className="text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View All →
              </Link>
            </div>

            {accounts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
                <p className="mb-4 text-gray-500">No accounts created yet.</p>
                <Link
                  href="/accounts"
                  className="inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Create Your First Account
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {accounts.slice(0, 4).map((account) => (
                  <AccountCard key={account.id} account={account} />
                ))}
              </div>
            )}
          </div>

          {/* Recent Transactions */}
          <div>
            <h2 className="mb-4 text-lg font-bold text-gray-900">Recent Transactions</h2>
            <div className="rounded-2xl border border-gray-200 bg-white px-4 shadow-sm">
              {recentTransactions.length === 0 ? (
                <div className="py-8 text-center text-gray-500">
                  No transactions yet.
                </div>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {recentTransactions.map((transaction) => (
                    <li key={transaction.id} className="flex items-center gap-3 py-3">
                      <TransactionIcon type={transaction.type} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {transaction.description}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {transaction.accountName} • {formatDate(transaction.transaction_date)}
                        </p>
                      </div>
                      <p
                        className={`text-sm font-semibold ${
                          transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {transaction.type === 'credit' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
