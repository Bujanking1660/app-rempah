import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { updateTransaksi } from '../../action'

type PageProps = {
  params: Promise<{
    id: string
  }>
}

type Barang = {
  id_barang: number
  nama_barang: string
  harga: number | string
  stok: number
  jenis_stok: string
  is_active: boolean
}

export default async function EditTransaksiPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: transaksi, error: transaksiError } = await supabase
    .from('transaksi')
    .select(`
      id,
      barang_id,
      qty_keluar,
      harga_jual,
      nama_pembeli,
      keterangan
    `)
    .eq('id', Number(id))
    .single()

  if (transaksiError || !transaksi) {
    redirect('/transaksi')
  }

  const { data: barangData, error: barangError } = await supabase
    .from('barang')
    .select('id_barang, nama_barang, harga, stok, jenis_stok, is_active')
    .eq('is_active', true)
    .order('nama_barang', { ascending: true })

  if (barangError) {
    return (
      <div className="p-8 rounded-[2rem] bg-rose-50 border border-rose-100 text-rose-600">
        <h2 className="font-bold">Gagal memuat master barang</h2>
        <p className="text-sm">{barangError.message}</p>
      </div>
    )
  }

  const barangList = (barangData ?? []) as Barang[]

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Edit Transaksi</h1>
          <p className="mt-2 text-slate-500 font-medium italic">Koreksi rincian ledger penjualan ID: #{transaksi.id}</p>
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
        <form action={updateTransaksi} className="space-y-8">
          <input type="hidden" name="id" value={transaksi.id} />

          <div className="grid gap-8">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Produk Terpilih</label>
              <div className="relative group">
                <select
                  name="barang_id"
                  defaultValue={String(transaksi.barang_id)}
                  className="w-full pl-5 pr-10 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner appearance-none"
                  required
                >
                  {barangList.map((item) => (
                    <option key={item.id_barang} value={item.id_barang}>
                      {item.nama_barang} — (Stok: {item.stok}) — Default: Rp {Number(item.harga).toLocaleString('id-ID')}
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
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Revision Quantity</label>
                <input
                  type="number"
                  name="qty_keluar"
                  min="1"
                  defaultValue={transaksi.qty_keluar}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold placeholder:text-slate-300 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Update Unit Price</label>
                <div className="relative">
                   <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">Rp</span>
                   <input
                    type="number"
                    name="harga_jual"
                    min="0"
                    defaultValue={Number(transaksi.harga_jual)}
                    className="w-full pl-10 pr-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Nama Pembeli (Update)</label>
              <input
                type="text"
                name="nama_pembeli"
                defaultValue={transaksi.nama_pembeli ?? ''}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner"
                placeholder="Opsional"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Sunting Memo</label>
              <textarea
                name="keterangan"
                rows={3}
                defaultValue={transaksi.keterangan ?? ''}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-medium placeholder:text-slate-300 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner resize-none"
                placeholder="Rincian tambahan revisi transaksi..."
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full py-5 bg-slate-900 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-slate-800 hover:-translate-y-0.5 active:scale-[0.98] transition-all shadow-xl shadow-slate-900/10"
            >
              Simpan Koreksi Ledger
            </button>
            <p className="mt-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
               Pembaruan ini akan menyesuaikan data omzet serta kalkulasi stok di seluruh sistem.
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}