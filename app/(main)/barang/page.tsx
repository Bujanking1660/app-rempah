import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import SearchInput from '@/components/search-input'
import ExportExcelButton from '@/components/export-excel-btn'

type Barang = {
  id_barang: number
  nama_barang: string
  harga: number | string
  stok: number
  jenis_stok: string
  is_active: boolean
}

export default async function BarangPage({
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

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role === 'petugas') {
    redirect('/petugas')
  }

  const { data, error } = await supabase
    .from('barang')
    .select('id_barang, nama_barang, harga, stok, jenis_stok, is_active')
    .order('id_barang', { ascending: true })

  if (error) {
    return (
      <div className="p-8 rounded-[2rem] bg-rose-50 border border-rose-100 text-rose-600">
        <h2 className="font-bold">Gagal memuat data</h2>
        <p className="text-sm">{error.message}</p>
      </div>
    )
  }

  let barang = (data ?? []) as Barang[]

  // Filter by search
  if (search) {
    const q = search.toLowerCase()
    barang = barang.filter((item) =>
      item.nama_barang.toLowerCase().includes(q),
    )
  }

  // Prepare export data
  const exportData = barang.map((item) => ({
    ID: item.id_barang,
    'Nama Barang': item.nama_barang,
    'Harga Satuan': Number(item.harga),
    Stok: item.stok,
    'Jenis Stok': item.jenis_stok,
    Status: item.is_active ? 'Aktif' : 'Nonaktif',
  }))

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col gap-4 md:gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
          <div>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">Data Barang</h1>
            <p className="mt-1 md:mt-2 text-sm md:text-base text-slate-500 font-medium font-sans">
              Kelola katalog rempah, pantau ketersediaan stok, dan atur harga pasar.
            </p>
          </div>

          {profile?.role === 'owner' && (
            <Link
              href="/barang/tambah"
              className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 md:px-6 py-3 md:py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-600 hover:-translate-y-0.5 transition-all active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              Tambah Barang
            </Link>
          )}
        </div>

        {/* Search & Export row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchInput placeholder="Cari nama barang..." />
          <ExportExcelButton data={exportData} filename="data_barang" />
        </div>
      </header>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-[2rem] border border-slate-200/60 bg-white shadow-sm transition-all hover:shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">ID</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Informasi Produk</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Harga Satuan</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Persediaan</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Status</th>
                {profile?.role === 'owner' && (
                  <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">Aksi</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {barang.length > 0 ? (
                barang.map((item) => (
                  <tr key={item.id_barang} className="group hover:bg-slate-50/80 transition-colors">
                    <td className="px-8 py-6 text-sm font-bold text-slate-400">#{item.id_barang}</td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{item.nama_barang}</p>
                          <p className="text-xs text-slate-400 font-medium">{item.jenis_stok}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-sm font-black text-slate-900">
                        Rp {Number(item.harga).toLocaleString('id-ID')}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                         <span className={`text-sm font-bold ${item.stok <= 5 ? 'text-rose-500' : 'text-slate-700'}`}>
                           {item.stok}
                         </span>
                         <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Unit</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        item.is_active 
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}>
                        <div className={`w-1 h-1 rounded-full ${item.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        {item.is_active ? 'Aktif' : 'Nonaktif'}
                      </div>
                    </td>
                    {profile?.role === 'owner' && (
                      <td className="px-8 py-6 text-right">
                        <Link
                          href={`/barang/${item.id_barang}/edit`}
                          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors shadow-sm active:scale-95"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                          Edit
                        </Link>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={profile?.role === 'owner' ? 6 : 5}
                    className="px-8 py-20 text-center"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-300">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      </div>
                      <p className="text-sm font-bold text-slate-400">
                        {search ? 'Tidak ditemukan barang dengan nama tersebut' : 'Belum ada data rempah yang terdaftar'}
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
        {barang.length > 0 ? (
          barang.map((item) => (
            <div key={item.id_barang} className="rounded-2xl border border-slate-200/60 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{item.nama_barang}</p>
                    <p className="text-xs text-slate-400 font-medium">{item.jenis_stok} · #{item.id_barang}</p>
                  </div>
                </div>
                <div className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  item.is_active 
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                }`}>
                  <div className={`w-1 h-1 rounded-full ${item.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                  {item.is_active ? 'Aktif' : 'Off'}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between pt-3 border-t border-slate-100">
                <div>
                  <p className="text-xs text-slate-400 font-medium">Harga</p>
                  <p className="text-sm font-black text-slate-900">Rp {Number(item.harga).toLocaleString('id-ID')}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 font-medium">Stok</p>
                  <p className={`text-sm font-bold ${item.stok <= 5 ? 'text-rose-500' : 'text-slate-700'}`}>
                    {item.stok} <span className="text-[10px] text-slate-400 font-bold">Unit</span>
                  </p>
                </div>
                {profile?.role === 'owner' && (
                  <Link
                    href={`/barang/${item.id_barang}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white active:scale-95 transition-transform"
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Edit
                  </Link>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl bg-white border border-slate-200/60 p-10 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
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