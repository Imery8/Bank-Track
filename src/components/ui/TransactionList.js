'use client'

import { useState } from 'react'
import { deleteTransaction } from '@/lib/database'
import ConfirmDialog from './ConfirmDialog'
import TransactionIcon from './TransactionIcon'

export default function TransactionList({ transactions, onTransactionDeleted }) {
  const [deletingId, setDeletingId] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState({ show: false, transactionId: null, description: '' })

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
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const handleDelete = (id) => {
    const transaction = transactions.find(t => t.id === id)
    setConfirmDelete({
      show: true,
      transactionId: id,
      description: transaction?.description || 'this transaction'
    })
  }

  const confirmDeleteTransaction = async () => {
    const id = confirmDelete.transactionId
    setDeletingId(id)
    setConfirmDelete({ show: false, transactionId: null, description: '' })

    try {
      await deleteTransaction(id)
      onTransactionDeleted(id)
    } catch (error) {
      console.error('Error deleting transaction:', error)
      alert('Failed to delete transaction')
    } finally {
      setDeletingId(null)
    }
  }

  const cancelDelete = () => {
    setConfirmDelete({ show: false, transactionId: null, description: '' })
  }

  if (transactions.length === 0) {
    return (
      <div className="py-12 text-center text-gray-500">
        <p>No transactions yet.</p>
      </div>
    )
  }

  return (
    <div>
      <ul className="divide-y divide-gray-100">
        {transactions.map((transaction) => (
          <li key={transaction.id} className="flex items-center gap-3 py-3">
            <TransactionIcon type={transaction.type} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-gray-900">{transaction.description}</p>
              <p className="text-sm text-gray-500">{formatDate(transaction.transaction_date)}</p>
            </div>
            <div className="text-right">
              <p
                className={`font-semibold ${
                  transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {transaction.type === 'credit' ? '+' : '-'}
                {formatCurrency(transaction.amount)}
              </p>
              <p className="text-xs capitalize text-gray-400">{transaction.type}</p>
            </div>
            <button
              onClick={() => handleDelete(transaction.id)}
              disabled={deletingId === transaction.id}
              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              aria-label={`Delete ${transaction.description}`}
            >
              {deletingId === transaction.id ? (
                <span className="text-xs font-medium">Deleting...</span>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M10 11v6M14 11v6" />
                </svg>
              )}
            </button>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        isOpen={confirmDelete.show}
        onClose={cancelDelete}
        onConfirm={confirmDeleteTransaction}
        title="Delete Transaction"
        message={`Are you sure you want to delete "${confirmDelete.description}"? This action cannot be undone.`}
        confirmText="Delete Transaction"
        cancelText="Cancel"
        danger={true}
      />
    </div>
  )
}
