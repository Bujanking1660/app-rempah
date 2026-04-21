'use client'

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-xl bg-green-600 px-4 py-2 text-sm font-medium text-white"
    >
      Print
    </button>
  )
}