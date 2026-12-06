import Link from 'next/link'

export default function AccountCard({ account, headerAction = null }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const balanceColor = account.current_balance >= 0 ? 'text-green-600' : 'text-red-600'

  return (
    <div className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-base font-bold text-blue-600" aria-hidden="true">
          {account.name.trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-gray-900">{account.name}</h3>
          <p className="text-xs text-gray-500">
            Initial: {formatCurrency(account.initial_balance)}
          </p>
        </div>
        {headerAction}
      </div>

      <div className="mt-5 flex-1">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Current Balance</p>
        <p className={`mt-1 text-2xl font-bold ${balanceColor}`}>
          {formatCurrency(account.current_balance)}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <Link
          href={`/accounts/${account.id}`}
          className="rounded-xl bg-blue-600 px-3 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          View Transactions
        </Link>
        <Link
          href={`/accounts/${account.id}/add-transaction`}
          className="rounded-xl bg-gray-100 px-3 py-2.5 text-center text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-200"
        >
          Add Transaction
        </Link>
      </div>
    </div>
  )
}
