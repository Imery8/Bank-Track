'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navigation from '@/components/layout/Navigation'
import AccountCard from '@/components/ui/AccountCard'
import AccountForm from '@/components/forms/AccountForm'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { getAccounts, createAccount, deleteAccount } from '@/lib/database'

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState({ show: false, accountId: null, accountName: '' })
  const router = useRouter()

  useEffect(() => {
    loadAccounts()
  }, [])

  const loadAccounts = async () => {
    try {
      const data = await getAccounts()
      setAccounts(data)
    } catch (error) {
      console.error('Error loading accounts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAccount = async (accountData) => {
    try {
      const newAccount = await createAccount(accountData.name, accountData.initialBalance)
      setAccounts([newAccount, ...accounts])
      setShowForm(false)
    } catch (error) {
      throw error
    }
  }

  const handleDeleteAccount = (accountId) => {
    const account = accounts.find(acc => acc.id === accountId)
    setConfirmDelete({
      show: true,
      accountId,
      accountName: account?.name || 'this account'
    })
  }

  const confirmDeleteAccount = async () => {
    const accountId = confirmDelete.accountId
    setDeleting(accountId)
    setConfirmDelete({ show: false, accountId: null, accountName: '' })

    try {
      await deleteAccount(accountId)
      setAccounts(accounts.filter(account => account.id !== accountId))
    } catch (error) {
      console.error('Error deleting account:', error)
      alert('Failed to delete account')
    } finally {
      setDeleting(null)
    }
  }

  const cancelDelete = () => {
    setConfirmDelete({ show: false, accountId: null, accountName: '' })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="flex h-64 flex-col items-center justify-center gap-3">
            <LoadingSpinner />
            <div className="text-sm text-gray-500">Loading accounts...</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900">Account Management</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              showForm
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {!showForm && (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            )}
            {showForm ? 'Cancel' : 'Create Account'}
          </button>
        </div>

        {showForm && (
          <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 text-lg font-bold text-gray-900">Create New Account</h2>
            <AccountForm onSubmit={handleCreateAccount} />
          </div>
        )}

        {accounts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
            <div className="mb-4 text-gray-500">No accounts created yet.</div>
            <button
              onClick={() => setShowForm(true)}
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Create Your First Account
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {accounts.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                headerAction={
                  <button
                    onClick={() => handleDeleteAccount(account.id)}
                    disabled={deleting === account.id}
                    className="-mr-1 -mt-1 shrink-0 rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    aria-label={`Delete ${account.name}`}
                  >
                    {deleting === account.id ? (
                      <span className="text-xs font-medium">Deleting...</span>
                    ) : (
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M10 11v6M14 11v6" />
                      </svg>
                    )}
                  </button>
                }
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={confirmDelete.show}
        onClose={cancelDelete}
        onConfirm={confirmDeleteAccount}
        title="Delete Account"
        message={`Are you sure you want to delete "${confirmDelete.accountName}"? All transactions will also be deleted. This action cannot be undone.`}
        confirmText="Delete Account"
        cancelText="Cancel"
        danger={true}
      />
    </div>
  )
}
