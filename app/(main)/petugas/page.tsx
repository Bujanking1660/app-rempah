import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SearchInput from '@/components/search-input'

type Barang = {
  id_barang: number
  nama_barang: string
  harga: number | string
  stok: number
  jenis_stok: string
}

export default async function PetugasPage({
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
    .select('role, nama')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'petugas') {
    redirect('/dashboard')
  }

  const { data, error } = await supabase
    .from('barang')
    .select('id_barang, nama_barang, harga, stok, jenis_stok')
    .eq('is_active', true)
    .order('nama_barang', { ascending: true })

  if (error) {
    return (
      <div className="p-8 rounded-[2rem] bg-rose-50 border border-rose-100 text-rose-600">
        <h2 className="font-bold">Gagal memuat data barang</h2>
        <p className="text-sm">{error.message}</p>
      </div>
    )
  }

  let barang = (data ?? []) as Barang[]

  if (search) {
    const q = search.toLowerCase()
    barang = barang.filter((item) =>
      item.nama_barang.toLowerCase().includes(q),
    )
  }

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col gap-4 md:gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
          <div>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">Halo, {profile?.nama} 👋</h1>
            <p className="mt-1 md:mt-2 text-sm md:text-base text-slate-500 font-medium">
              Berikut adalah daftar ketersediaan barang dan harga saat ini.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <SearchInput placeholder="Cari nama barang..." />
        </div>
      </header>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-[2rem] border border-slate-200/60 bg-white shadow-sm hover:shadow-md transition-all">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">ID</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Informasi Produk</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Harga Satuan</th>
                <th className="px-8 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Persediaan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {barang.length > 0 ? (
                barang.map((item) => (
                  <tr key={item.id_barang} className="group hover:bg-slate-50/80 transition-colors">
                    <td className="px-8 py-6 text-sm font-bold text-slate-400">#{item.id_barang}</td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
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
                         {item.stok <= 5 && (
                           <span className="ml-2 px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-black uppercase tracking-wider border border-rose-100">
                             Menipis
                           </span>
                         )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-300">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                        </svg>
                      </div>
                      <p className="text-sm font-bold text-slate-400">
                        {search ? 'Tidak ditemukan barang dengan nama tersebut' : 'Belum ada data barang'}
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
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{item.nama_barang}</p>
                    <p className="text-xs text-slate-400 font-medium">{item.jenis_stok} · #{item.id_barang}</p>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between pt-3 border-t border-slate-100">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Harga</p>
                  <p className="text-sm font-black text-slate-900">Rp {Number(item.harga).toLocaleString('id-ID')}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Stok</p>
                  <div className="flex items-center justify-end gap-1">
                    <p className={`text-sm font-bold ${item.stok <= 5 ? 'text-rose-500' : 'text-slate-700'}`}>
                      {item.stok} <span className="text-[10px] text-slate-400 font-bold">Unit</span>
                    </p>
                    {item.stok <= 5 && (
                      <span className="w-2 h-2 rounded-full bg-rose-500" title="Stok Menipis" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl bg-white border border-slate-200/60 p-10 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300">
                 <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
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