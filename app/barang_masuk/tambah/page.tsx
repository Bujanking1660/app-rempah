import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { createBarangMasuk } from '../actions'

type Barang = {
  id_barang: number
  nama_barang: string
  jenis_stok: string
  is_active: boolean
}

export default async function TambahBarangMasukPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: barangData, error } = await supabase
    .from('barang')
    .select('id_barang, nama_barang, jenis_stok, is_active')
    .eq('is_active', true)
    .order('nama_barang', { ascending: true })

  if (error) {
    return (
      <main className="p-6">
        <p className="text-red-600">Gagal memuat barang: {error.message}</p>
      </main>
    )
  }

  const barangList = (barangData ?? []) as Barang[]

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Tambah Barang Masuk</h1>
            <p className="mt-1 text-sm text-slate-600">
              Catat stok barang yang baru masuk
            </p>
          </div>

          <Link
            href="/barang_masuk"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Kembali
          </Link>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow">
          <form action={createBarangMasuk} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Pilih Barang</label>
              <select
                name="barang_id"
                className="w-full rounded-xl border px-3 py-2 outline-none focus:ring"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Pilih barang
                </option>
                {barangList.map((item) => (
                  <option key={item.id_barang} value={item.id_barang}>
                    {item.nama_barang} ({item.jenis_stok})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Qty Masuk</label>
              <input
                type="number"
                name="qty_masuk"
                min="1"
                className="w-full rounded-xl border px-3 py-2 outline-none focus:ring"
                placeholder="Contoh: 10"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Harga Beli</label>
              <input
                type="number"
                name="harga_beli"
                min="0"
                className="w-full rounded-xl border px-3 py-2 outline-none focus:ring"
                placeholder="Opsional"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Keterangan</label>
              <textarea
                name="keterangan"
                rows={3}
                className="w-full rounded-xl border px-3 py-2 outline-none focus:ring"
                placeholder="Contoh: stok dari supplier A"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 px-4 py-2 font-medium text-white"
            >
              Simpan Barang Masuk
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}