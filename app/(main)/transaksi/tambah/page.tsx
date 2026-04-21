import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { createTransaksi } from '../action'

type Barang = {
  id_barang: number
  nama_barang: string
  harga: number | string
  stok: number
  jenis_stok: string
  is_active: boolean
}

export default async function TambahTransaksiPage() {
  const supabase = await createClient()

  const { data: barangData, error } = await supabase
    .from('barang')
    .select('id_barang, nama_barang, harga, stok, jenis_stok, is_active')
    .eq('is_active', true)
    .order('nama_barang', { ascending: true })

  if (error) {
    return (
      <div className="p-8 rounded-[2rem] bg-rose-50 border border-rose-100 text-rose-600">
        <h2 className="font-bold">Gagal memuat master barang</h2>
        <p className="text-sm">{error.message}</p>
      </div>
    )
  }

  const barangList = (barangData ?? []) as Barang[]

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Input Transaksi</h1>
          <p className="mt-2 text-slate-500 font-medium italic">Pencatatan penjualan rempah real-time ke sistem kasir.</p>
        </div>

        <Link
          href="/transaksi"
          className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-900 hover:border-slate-900 transition-all active:scale-95"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Link>
      </header>

      <div className="rounded-[2.5rem] bg-white p-8 md:p-10 shadow-sm border border-slate-200/60 transition-all hover:shadow-md">
        <form action={createTransaksi} className="space-y-8">
          <div className="grid gap-8">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Produk Rempah</label>
              <div className="relative group">
                <select
                  name="barang_id"
                  className="w-full pl-5 pr-10 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner appearance-none"
                  defaultValue=""
                  required
                >
                  <option value="" disabled>Pilih barang yang dibeli...</option>
                  {barangList.map((item) => (
                    <option key={item.id_barang} value={item.id_barang}>
                      {item.nama_barang} — (Stok: {item.stok}) — Rp {Number(item.harga).toLocaleString('id-ID')}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Quantity Keluar</label>
                <input
                  type="number"
                  name="qty_keluar"
                  min="1"
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold placeholder:text-slate-300 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner"
                  placeholder="Jumlah..."
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Harga Jual Per Unit</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">Rp</span>
                  <input
                    type="number"
                    name="harga_jual"
                    min="0"
                    className="w-full pl-10 pr-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold placeholder:text-slate-200 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner"
                    placeholder="Contoh: 80000"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Nama Pembeli (Konsumen)</label>
              <input
                type="text"
                name="nama_pembeli"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold placeholder:text-slate-300 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner"
                placeholder="Identitas pembeli (opsional)"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Memo Transaksi</label>
              <textarea
                name="keterangan"
                rows={3}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-medium placeholder:text-slate-300 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner resize-none"
                placeholder="Rincian tambahan transaksi..."
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full py-5 bg-emerald-600 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-emerald-700 hover:-translate-y-0.5 active:scale-[0.98] transition-all shadow-xl shadow-emerald-600/20"
            >
              Simpan Transaksi Kasir
            </button>
            <p className="mt-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
               Total tagihan akan dikalkulasi otomatis dan stok akan langsung berkurang.
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}