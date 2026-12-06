'use client'

import { useState } from 'react'

export default function TransactionForm({ onSubmit, accountName }) {
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('debit')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (!amount || !description.trim()) {
      setError('Amount and description are required')
      setLoading(false)
      return
    }

    const transactionAmount = parseFloat(amount)
    if (transactionAmount <= 0) {
      setError('Amount must be greater than 0')
      setLoading(false)
      return
    }

    try {
      await onSubmit({
        amount: transactionAmount,
        type,
        description: description.trim(),
        date
      })
      setAmount('')
      setDescription('')
      setDate(new Date().toISOString().split('T')[0])
    } catch (error) {
      setError(error.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = 'block w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-base text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30'

  const typeOptions = [
    { value: 'debit', label: 'Expense/Purchase', hint: 'Debit' },
    { value: 'credit', label: 'Add Money', hint: 'Credit' },
  ]

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <h3 className="mb-5 text-lg font-bold text-gray-900">
        Add Transaction {accountName && `to ${accountName}`}
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <fieldset>
          <legend className="mb-1.5 block text-sm font-medium text-gray-700">Transaction Type</legend>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
            {typeOptions.map((option) => {
              const selected = type === option.value
              const selectedColor = option.value === 'credit' ? 'text-green-700' : 'text-red-700'
              return (
                <label
                  key={option.value}
                  className={`cursor-pointer rounded-lg px-3 py-2 text-center transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-500 ${
                    selected ? `bg-white shadow-sm ${selectedColor}` : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <input
                    type="radio"
                    name="type"
                    value={option.value}
                    checked={selected}
                    onChange={(e) => setType(e.target.value)}
                    className="sr-only"
                  />
                  <span className="block text-sm font-semibold">{option.label}</span>
                  <span className="block text-xs opacity-70">{option.hint}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="amount" className="mb-1.5 block text-sm font-medium text-gray-700">
              Amount
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input
                id="amount"
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className={`${inputClass} pl-7`}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="date" className="mb-1.5 block text-sm font-medium text-gray-700">
              Transaction Date
            </label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${inputClass} min-h-[50px]`}
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-gray-700">
            Description
          </label>
          <input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., Grocery shopping, Gas, Transfer from bank"
            className={inputClass}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-blue-600 px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {loading ? 'Adding Transaction...' : 'Add Transaction'}
        </button>
      </form>
    </div>
  )
}
