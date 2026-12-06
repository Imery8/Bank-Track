// Round badge showing money coming in (credit) or going out (debit).
export default function TransactionIcon({ type }) {
  const isCredit = type === 'credit'
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
        isCredit ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {isCredit ? <path d="M17 7L7 17M7 9v8h8" /> : <path d="M7 17L17 7M9 7h8v8" />}
      </svg>
    </span>
  )
}
