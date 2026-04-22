import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { deleteBarangMasuk } from './actions'
import DeleteBarangMasukButton from '@/components/barang_masuk/delete_btn'
import SearchInput from '@/components/search-input'
import ExportExcelButton from '@/components/export-excel-btn'

type BarangMasukRow = {
  id: number
  tanggal: string
  barang_id: number
  qty_masuk: number
  harga_beli: number | string | null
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

export default async function BarangMasukPage({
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

  const { data: barangMasukData, error: barangMasukError } = await supabase
    .from('barang_masuk')
    .select(`
      id,
      tanggal,
      barang_id,
      qty_masuk,
      harga_beli,
      keterangan,
      created_by
    `)
    .order('id', { ascending: false })

  if (barangMasukError) {
    return (
      <div className="p-8 rounded-[2rem] bg-rose-50 border border-rose-100 text-rose-600">
        <h2 className="font-bold">Gagal memuat history</h2>
        <p className="text-sm">{barangMasukError.message}</p>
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

  const allRows = (barangMasukData ?? []) as BarangMasukRow[]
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
    const petugas = profileMap[item.created_by]
    return {
      ID: item.id,
      Tanggal: new Date(item.tanggal).toLocaleDateString('id-ID'),
      'Nama Barang': barang?.nama_barang ?? '-',
      'Jenis Stok': barang?.jenis_stok ?? '-',
      'Qty Masuk': item.qty_masuk,
      'Harga Beli': item.harga_beli !== null ? Number(item.harga_beli) : 0,
      Petugas: petugas?.nama ?? '-',
      Keterangan: item.keterangan || '-',
    }
  })

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col gap-4 md:gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
          <div>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">Barang Masuk</h1>
            <p className="mt-1 md:mt-2 text-sm md:text-base text-slate-500 font-medium">
              History pengadaan dan penambahan stok rempah dari supplier.
            </p>
          </div>

          <Link
            href="/barang_masuk/tambah"
            className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 md:px-6 py-3 md:py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/10 hover:bg-slate-800 hover:-translate-y-0.5 transition-all active:scale-95"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Input Stok Masuk
          </Link>
        </div>

        {/* Search & Export row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchInput placeholder="Cari nama barang..." />
          <ExportExcelButton data={exportData} filename="barang_masuk" />
        </div>
      </header>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-[2rem] border border-slate-200/60 bg-white shadow-sm hover:shadow-md transition-all">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Waktu</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Item Rempah</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Quantity</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Harga Beli</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Petugas / Ket</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">Manajemen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {rows.length > 0 ? (
                rows.map((item) => {
                  const barang = barangMap[item.barang_id]
                  const petugas = profileMap[item.created_by]

                  return (
                    <tr key={item.id} className="group hover:bg-slate-50/80 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-900">
                             {new Date(item.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                             {new Date(item.tanggal).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                             </svg>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{barang?.nama_barang ?? 'Unknown Item'}</p>
                            <p className="text-xs text-slate-400 font-medium">{barang?.jenis_stok ?? '-'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50/50 border border-blue-100 text-blue-700">
                           <span className="text-sm font-black">+{item.qty_masuk}</span>
                           <span className="text-[10px] font-bold uppercase tracking-tighter">Unit</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-sm font-black text-slate-900">
                          {item.harga_beli !== null
                            ? `Rp ${Number(item.harga_beli).toLocaleString('id-ID')}`
                            : '-'}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                           <span className="text-sm font-bold text-slate-700">{petugas?.nama ?? '-'}</span>
                           <span className="text-xs text-slate-400 font-medium italic truncate max-w-[150px]">{item.keterangan || 'Tanpa keterangan'}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/barang_masuk/${item.id}/edit`}
                            className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors active:scale-95 border border-slate-200"
                          >
                            Edit
                          </Link>

                          {currentProfile?.role === 'owner' && (
                            <form action={deleteBarangMasuk} className="inline-block">
                              <input type="hidden" name="id" value={item.id} />
                              <DeleteBarangMasukButton />
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-300">
                         <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 11l3-3m0 0l3 3m-3-3v8m0-13a9 9 0 110 18 9 9 0 010-18z" />
                         </svg>
                      </div>
                      <p className="text-sm font-bold text-slate-400">
                        {search ? 'Tidak ditemukan data dengan nama tersebut' : 'Belum ada history riwayat stok masuk'}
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
            const petugas = profileMap[item.created_by]

            return (
              <div key={item.id} className="rounded-2xl border border-slate-200/60 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{barang?.nama_barang ?? 'Unknown'}</p>
                      <p className="text-xs text-slate-400 font-medium">{barang?.jenis_stok ?? '-'}</p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 shrink-0">
                    <span className="text-xs font-black">+{item.qty_masuk}</span>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Tanggal</p>
                    <p className="text-sm font-bold text-slate-900">
                      {new Date(item.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Harga Beli</p>
                    <p className="text-sm font-black text-slate-900">
                      {item.harga_beli !== null ? `Rp ${Number(item.harga_beli).toLocaleString('id-ID')}` : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Petugas</p>
                    <p className="text-sm font-bold text-slate-700">{petugas?.nama ?? '-'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Keterangan</p>
                    <p className="text-xs text-slate-500 font-medium italic truncate">{item.keterangan || 'Tanpa ket.'}</p>
                  </div>
                </div>

                <div className="mt-3 flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <Link
                    href={`/barang_masuk/${item.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 active:scale-95 transition-transform border border-slate-200"
                  >
                    Edit
                  </Link>
                  {currentProfile?.role === 'owner' && (
                    <form action={deleteBarangMasuk} className="inline-block">
                      <input type="hidden" name="id" value={item.id} />
                      <DeleteBarangMasukButton />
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 11l3-3m0 0l3 3m-3-3v8m0-13a9 9 0 110 18 9 9 0 010-18z" />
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