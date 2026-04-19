import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

type BarangMasuk = {
    id: number
    tanggal: string
    qty_masuk: number
    harga_beli: number | string | null
    keterangan: string | null
    barang: {
        nama_barang: string
        jenis_stok: string
    } | null
    profiles: {
        nama: string
    } | null
}

export default async function BarangMasukPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data, error } = await supabase
        .from('barang_masuk')
        .select(`
      id,
      tanggal,
      qty_masuk,
      harga_beli,
      keterangan,
      barang:barang_id (
        nama_barang,
        jenis_stok
      ),
      profiles:created_by (
        nama
      )
    `)
        .order('id', { ascending: false })

    if (error) {
        return (
            <main className="p-6">
                <p className="text-red-600">Gagal memuat data barang masuk: {error.message}</p>
            </main>
        )
    }

    const rows = (data ?? []) as unknown as BarangMasuk[]

    return (
        <main className="min-h-screen bg-slate-50 p-6">
            <div className="mx-auto max-w-6xl">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold">Barang Masuk</h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Riwayat penambahan stok barang
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Link
                            href="/barang_masuk/tambah"
                            className="rounded-xl bg-green-600 px-4 py-2 text-sm font-medium text-white"
                        >
                            Tambah Barang Masuk
                        </Link>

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
                                <th className="px-4 py-3 text-left">Tanggal</th>
                                <th className="px-4 py-3 text-left">Barang</th>
                                <th className="px-4 py-3 text-left">Jenis</th>
                                <th className="px-4 py-3 text-left">Qty Masuk</th>
                                <th className="px-4 py-3 text-left">Harga Beli</th>
                                <th className="px-4 py-3 text-left">Petugas</th>
                                <th className="px-4 py-3 text-left">Keterangan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.length > 0 ? (
                                rows.map((item) => (
                                    <tr key={item.id} className="border-t">
                                        <td className="px-4 py-3">
                                            {new Date(item.tanggal).toLocaleString('id-ID')}
                                        </td>
                                        <td className="px-4 py-3">{item.barang?.nama_barang ?? '-'}</td>
                                        <td className="px-4 py-3">{item.barang?.jenis_stok ?? '-'}</td>
                                        <td className="px-4 py-3">{item.qty_masuk}</td>
                                        <td className="px-4 py-3">
                                            {item.harga_beli !== null
                                                ? `Rp ${Number(item.harga_beli).toLocaleString('id-ID')}`
                                                : '-'}
                                        </td>
                                        <td className="px-4 py-3">{item.profiles?.nama ?? '-'}</td>
                                        <td className="px-4 py-3">{item.keterangan ?? '-'}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                                        Belum ada data barang masuk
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