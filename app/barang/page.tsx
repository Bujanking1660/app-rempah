import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

type Barang = {
  id_barang: number
  nama_barang: string
  harga: number | string
  stok: number
  jenis_stok: string
  is_active: boolean
}

export default async function BarangPage() {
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

  const { data, error } = await supabase
    .from('barang')
    .select('id_barang, nama_barang, harga, stok, jenis_stok, is_active')
    .order('id_barang', { ascending: true })

  if (error) {
    return (
      <main className="p-6">
        <p className="text-red-600">Gagal memuat data barang: {error.message}</p>
      </main>
    )
  }

  const barang = (data ?? []) as Barang[]

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Data Barang</h1>
            <p className="mt-1 text-sm text-slate-600">
              List harga, stok, dan jenis stok barang
            </p>
          </div>

          <div className="flex gap-2">
            {profile?.role === 'owner' && (
              <Link
                href="/barang/tambah"
                className="rounded-xl bg-green-600 px-4 py-2 text-sm font-medium text-white"
              >
                Tambah Barang
              </Link>
            )}

            <Link
              href="/dashboard"
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
            >
              Kembali
            </Link>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Nama Barang</th>
                <th className="px-4 py-3 text-left">Harga</th>
                <th className="px-4 py-3 text-left">Stok</th>
                <th className="px-4 py-3 text-left">Jenis Stok</th>
                <th className="px-4 py-3 text-left">Status</th>
                {profile?.role === 'owner' && (
                  <th className="px-4 py-3 text-left">Aksi</th>
                )}
              </tr>
            </thead>
            <tbody>
              {barang.length > 0 ? (
                barang.map((item) => (
                  <tr key={item.id_barang} className="border-t">
                    <td className="px-4 py-3">{item.id_barang}</td>
                    <td className="px-4 py-3">{item.nama_barang}</td>
                    <td className="px-4 py-3">
                      Rp {Number(item.harga).toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3">{item.stok}</td>
                    <td className="px-4 py-3">{item.jenis_stok}</td>
                    <td className="px-4 py-3">
                      {item.is_active ? 'Aktif' : 'Nonaktif'}
                    </td>
                    {profile?.role === 'owner' && (
                      <td className="px-4 py-3">
                        <Link
                          href={`/barang/${item.id_barang}/edit`}
                          className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white"
                        >
                          Edit
                        </Link>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={profile?.role === 'owner' ? 7 : 6}
                    className="px-4 py-6 text-center text-slate-500"
                  >
                    Belum ada data barang
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}