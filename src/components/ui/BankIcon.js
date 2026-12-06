// The Bank Track bank-building mark, drawn in the current text color.
export default function BankIcon({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="112 112 288 288" className={className} fill="currentColor" aria-hidden="true">
      <path d="M256 128 L392 194 L120 194 Z" stroke="currentColor" strokeWidth="16" strokeLinejoin="round" />
      <rect x="136" y="206" width="240" height="20" rx="4" />
      <rect x="152" y="240" width="32" height="100" rx="4" />
      <rect x="208" y="240" width="32" height="100" rx="4" />
      <rect x="272" y="240" width="32" height="100" rx="4" />
      <rect x="328" y="240" width="32" height="100" rx="4" />
      <rect x="120" y="352" width="272" height="30" rx="8" />
    </svg>
  )
}
