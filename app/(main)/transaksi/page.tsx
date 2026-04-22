import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { deleteTransaksi } from './action'
import DeleteTransaksiButton from '@/components/transaksi/delete-btn'
import SearchInput from '@/components/search-input'
import ExportExcelButton from '@/components/export-excel-btn'

type TransaksiRow = {
  id: number
  tanggal: string
  barang_id: number
  qty_keluar: number
  harga_jual: number | string
  total: number | string
  nama_pembeli: string | null
  keterangan: string | null
  created_by: string
}

type BarangRow = {
  id_barang: number
  nama_barang: string
  jenis_stok: string
}

type ProfileRow = {
  id: string
  nama: string
  role: string
}

export default async function TransaksiPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>
}) {
  const { search } = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: currentProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (currentProfile?.role === 'petugas') {
    redirect('/petugas')
  }

  const { data: transaksiData, error: transaksiError } = await supabase
    .from('transaksi')
    .select(`
      id,
      tanggal,
      barang_id,
      qty_keluar,
      harga_jual,
      total,
      nama_pembeli,
      keterangan,
      created_by
    `)
    .order('id', { ascending: false })

  if (transaksiError) {
    return (
      <div className="p-8 rounded-[2rem] bg-rose-50 border border-rose-100 text-rose-600">
        <h2 className="font-bold">Gagal memuat transaksi</h2>
        <p className="text-sm">{transaksiError.message}</p>
      </div>
    )
  }

  const { data: barangData, error: barangError } = await supabase
    .from('barang')
    .select('id_barang, nama_barang, jenis_stok')

  if (barangError) {
    return (
      <div className="p-8 rounded-[2rem] bg-rose-50 border border-rose-100 text-rose-600">
        <h2 className="font-bold">Gagal memuat master barang</h2>
        <p className="text-sm">{barangError.message}</p>
      </div>
    )
  }

  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('id, nama, role')

  if (profileError) {
    return (
      <div className="p-8 rounded-[2rem] bg-rose-50 border border-rose-100 text-rose-600">
        <h2 className="font-bold">Gagal memuat master petugas</h2>
        <p className="text-sm">{profileError.message}</p>
      </div>
    )
  }

  const allRows = (transaksiData ?? []) as TransaksiRow[]
  const barangList = (barangData ?? []) as BarangRow[]
  const profileList = (profileData ?? []) as ProfileRow[]

  const barangMap: Record<number, BarangRow> = {}
  barangList.forEach((item) => {
    barangMap[item.id_barang] = item
  })

  const profileMap: Record<string, ProfileRow> = {}
  profileList.forEach((item) => {
    profileMap[item.id] = item
  })

  // Filter by search (search by barang name)
  const rows = search
    ? allRows.filter((item) => {
        const barang = barangMap[item.barang_id]
        return barang?.nama_barang.toLowerCase().includes(search.toLowerCase())
      })
    : allRows

  // Prepare export data
  const exportData = rows.map((item) => {
    const barang = barangMap[item.barang_id]
    return {
      'Kode Transaksi': `TRX-${item.id.toString().padStart(4, '0')}`,
      Tanggal: new Date(item.tanggal).toLocaleDateString('id-ID'),
      'Nama Barang': barang?.nama_barang ?? '-',
      'Qty Keluar': item.qty_keluar,
      'Harga Jual': Number(item.harga_jual),
      Total: Number(item.total),
      Pembeli: item.nama_pembeli || 'Umum',
      Keterangan: item.keterangan || '-',
    }
  })

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col gap-4 md:gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
          <div>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">Transaksi</h1>
            <p className="mt-1 md:mt-2 text-sm md:text-base text-slate-500 font-medium">
              History penjualan dan pengeluaran barang real-time.
            </p>
          </div>

          <Link
            href="/transaksi/tambah"
            className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 md:px-6 py-3 md:py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 hover:-translate-y-0.5 transition-all active:scale-95"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Input Transaksi Baru
          </Link>
        </div>

        {/* Search & Export row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchInput placeholder="Cari nama barang..." />
          <ExportExcelButton data={exportData} filename="transaksi" />
        </div>
      </header>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-[2rem] border border-slate-200/60 bg-white shadow-sm hover:shadow-md transition-all">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Waktu / Kode</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Item Produk</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 text-center">Quantity</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">Nilai Jual</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">Total Akhir</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Pelanggan / Ket</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {rows.length > 0 ? (
                rows.map((item) => {
                  const barang = barangMap[item.barang_id]

                  return (
                    <tr key={item.id} className="group hover:bg-slate-50/80 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-900">
                             {new Date(item.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                             TRX-{item.id.toString().padStart(4, '0')}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-all">
                             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                             </svg>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{barang?.nama_barang ?? 'Unknown'}</p>
                            <p className="text-xs text-slate-400 font-medium tracking-tight uppercase">{barang?.jenis_stok ?? '-'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center">
                         <span className="text-sm font-black text-slate-900 leading-none">-{item.qty_keluar}</span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <span className="text-sm font-bold text-slate-400">
                          Rp {Number(item.harga_jual).toLocaleString('id-ID')}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <span className="text-sm font-black text-slate-900 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                          Rp {Number(item.total).toLocaleString('id-ID')}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col max-w-[150px]">
                           <span className="text-sm font-bold text-slate-700 truncate">{item.nama_pembeli || 'Umum'}</span>
                           <span className="text-[10px] text-slate-400 font-medium truncate uppercase tracking-tight">{item.keterangan || '-'}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/transaksi/${item.id}/edit`}
                            className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors active:scale-95 shadow-sm"
                          >
                            Edit
                          </Link>

                          {currentProfile?.role === 'owner' && (
                            <form action={deleteTransaksi} className="inline-block">
                              <input type="hidden" name="id" value={item.id} />
                              <DeleteTransaksiButton />
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-300">
                         <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                         </svg>
                      </div>
                      <p className="text-sm font-bold text-slate-400">
                        {search ? 'Tidak ditemukan transaksi dengan nama barang tersebut' : 'Belum ada history transaksi yang tercatat'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {rows.length > 0 ? (
          rows.map((item) => {
            const barang = barangMap[item.barang_id]

            return (
              <div key={item.id} className="rounded-2xl border border-slate-200/60 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{barang?.nama_barang ?? 'Unknown'}</p>
                      <p className="text-xs text-slate-400 font-medium">TRX-{item.id.toString().padStart(4, '0')}</p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-slate-900 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200 shrink-0">
                    Rp {Number(item.total).toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Tanggal</p>
                    <p className="text-sm font-bold text-slate-900">
                      {new Date(item.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Qty Keluar</p>
                    <p className="text-sm font-black text-rose-500">-{item.qty_keluar} Unit</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Harga Jual</p>
                    <p className="text-sm font-bold text-slate-700">Rp {Number(item.harga_jual).toLocaleString('id-ID')}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pembeli</p>
                    <p className="text-sm font-bold text-slate-700 truncate">{item.nama_pembeli || 'Umum'}</p>
                  </div>
                </div>

                <div className="mt-3 flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <Link
                    href={`/transaksi/${item.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 active:scale-95 transition-transform shadow-sm"
                  >
                    Edit
                  </Link>
                  {currentProfile?.role === 'owner' && (
                    <form action={deleteTransaksi} className="inline-block">
                      <input type="hidden" name="id" value={item.id} />
                      <DeleteTransaksiButton />
                    </form>
                  )}
                </div>
              </div>
            )
          })
        ) : (
          <div className="rounded-2xl bg-white border border-slate-200/60 p-10 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm font-bold text-slate-400">
                {search ? 'Tidak ditemukan' : 'Belum ada data'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}