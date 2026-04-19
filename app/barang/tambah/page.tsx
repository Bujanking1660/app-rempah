import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { createBarang } from '../actions'

export default async function TambahBarangPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'owner') {
    redirect('/barang')
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Tambah Barang</h1>
            <p className="mt-1 text-sm text-slate-600">
              Tambahkan master barang baru
            </p>
          </div>

          <Link
            href="/barang"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Kembali
          </Link>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow">
          <form action={createBarang} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Nama Barang
              </label>
              <input
                type="text"
                name="nama_barang"
                className="w-full rounded-xl border px-3 py-2 outline-none focus:ring"
                placeholder="Contoh: Lada Hitam"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Harga</label>
              <input
                type="number"
                name="harga"
                min="0"
                className="w-full rounded-xl border px-3 py-2 outline-none focus:ring"
                placeholder="Contoh: 75000"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Jenis Stok
              </label>
              <select
                name="jenis_stok"
                className="w-full rounded-xl border px-3 py-2 outline-none focus:ring"
                required
                defaultValue=""
              >
                <option value="" disabled>
                  Pilih jenis stok
                </option>
                <option value="karung">Karung</option>
                <option value="ball">Ball</option>
                <option value="kardus">Kardus</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 px-4 py-2 font-medium text-white"
            >
              Simpan Barang
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}