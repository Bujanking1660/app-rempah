'use client'

import { useFormStatus } from 'react-dom'

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
      onClick={(e) => {
        const ok = window.confirm('Yakin ingin menghapus data barang masuk ini?')
        if (!ok) e.preventDefault()
      }}
    >
      {pending ? 'Menghapus...' : 'Hapus'}
    </button>
  )
}

export default function DeleteBarangMasukButton() {
  return <SubmitButton />
}