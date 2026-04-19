import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { updateBarang } from '../../actions'

type PageProps = {
  params: Promise<{
    id: string
  }>
}

export default async function EditBarangPage({ params }: PageProps) {
  const { id } = await params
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

  const { data: barang, error } = await supabase
    .from('barang')
    .select('id_barang, nama_barang, harga, jenis_stok, is_active')
    .eq('id_barang', Number(id))
    .single()

  if (error || !barang) {
    redirect('/barang')
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Edit Barang</h1>
            <p className="mt-1 text-sm text-slate-600">
              Ubah data master barang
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
          <form action={updateBarang} className="space-y-4">
            <input type="hidden" name="id_barang" value={barang.id_barang} />

            <div>
              <label className="mb-1 block text-sm font-medium">
                Nama Barang
              </label>
              <input
                type="text"
                name="nama_barang"
                defaultValue={barang.nama_barang}
                className="w-full rounded-xl border px-3 py-2 outline-none focus:ring"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Harga</label>
              <input
                type="number"
                name="harga"
                min="0"
                defaultValue={Number(barang.harga)}
                className="w-full rounded-xl border px-3 py-2 outline-none focus:ring"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Jenis Stok
              </label>
              <select
                name="jenis_stok"
                defaultValue={barang.jenis_stok}
                className="w-full rounded-xl border px-3 py-2 outline-none focus:ring"
                required
              >
                <option value="karung">Karung</option>
                <option value="ball">Ball</option>
                <option value="kardus">Kardus</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Status</label>
              <select
                name="is_active"
                defaultValue={String(barang.is_active)}
                className="w-full rounded-xl border px-3 py-2 outline-none focus:ring"
              >
                <option value="true">Aktif</option>
                <option value="false">Nonaktif</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 px-4 py-2 font-medium text-white"
            >
              Update Barang
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}