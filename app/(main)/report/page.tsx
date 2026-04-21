import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import PrintButton from '@/components/print-btn'

type SearchParams = Promise<{
  mode?: string
  month?: string
  week?: string
}>

type TransaksiRow = {
  id: number
  tanggal: string
  barang_id: number
  qty_keluar: number
  harga_jual: number | string
  total: number | string
  nama_pembeli: string | null
}

type BarangRow = {
  id_barang: number
  nama_barang: string
}

type ProdukTerlarisItem = {
  nama_barang: string
  total_terjual: number
}

function getCurrentMonthValue() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

function getMonthRange(monthValue: string) {
  const [year, month] = monthValue.split('-').map(Number)

  const start = new Date(year, month - 1, 1, 0, 0, 0, 0)
  const end = new Date(year, month, 0, 23, 59, 59, 999)

  return { start, end }
}

function getWeekOfMonthRange(monthValue: string, week: number) {
  const [year, month] = monthValue.split('-').map(Number)

  const startDay = (week - 1) * 7 + 1
  const endDay = week * 7
  const lastDate = new Date(year, month, 0).getDate()

  const start = new Date(year, month - 1, startDay, 0, 0, 0, 0)
  const end = new Date(
    year,
    month - 1,
    Math.min(endDay, lastDate),
    23,
    59,
    59,
    999
  )

  return { start, end }
}

function toIsoString(date: Date) {
  return date.toISOString()
}

export default async function ReportPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { mode = 'weekly', month, week } = await searchParams

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('nama, role')
    .eq('id', user.id)
    .single()

  const currentMonth = getCurrentMonthValue()
  const selectedMonth = month || currentMonth
  const selectedWeek = Number(week || 1)

  const range =
    mode === 'monthly'
      ? getMonthRange(selectedMonth)
      : getWeekOfMonthRange(selectedMonth, selectedWeek)

  const startIso = toIsoString(range.start)
  const endIso = toIsoString(range.end)

  const { data: transaksiData, error: transaksiError } = await supabase
    .from('transaksi')
    .select(`
      id,
      tanggal,
      barang_id,
      qty_keluar,
      harga_jual,
      total,
      nama_pembeli
    `)
    .gte('tanggal', startIso)
    .lte('tanggal', endIso)
    .order('tanggal', { ascending: false })

  if (transaksiError) {
    return (
      <div className="p-8 rounded-[2rem] bg-rose-50 border border-rose-100 text-rose-600">
        <h2 className="font-bold">Gagal memuat report</h2>
        <p className="text-sm">{transaksiError.message}</p>
      </div>
    )
  }

  const { data: barangData, error: barangError } = await supabase
    .from('barang')
    .select('id_barang, nama_barang')

  if (barangError) {
    return (
      <div className="p-8 rounded-[2rem] bg-rose-50 border border-rose-100 text-rose-600">
        <h2 className="font-bold">Gagal memuat master data</h2>
        <p className="text-sm">{barangError.message}</p>
      </div>
    )
  }

  const transaksi = (transaksiData ?? []) as TransaksiRow[]
  const barangList = (barangData ?? []) as BarangRow[]

  const barangMap: Record<number, string> = {}
  barangList.forEach((item) => {
    barangMap[item.id_barang] = item.nama_barang
  })

  const totalTransaksi = transaksi.length
  const totalQty = transaksi.reduce((sum, item) => sum + Number(item.qty_keluar || 0), 0)
  const totalOmzet = transaksi.reduce((sum, item) => sum + Number(item.total || 0), 0)

  const produkMap: Record<string, number> = {}
  transaksi.forEach((item) => {
    const namaBarang = barangMap[item.barang_id] || 'Unknown'
    produkMap[namaBarang] =
      (produkMap[namaBarang] || 0) + Number(item.qty_keluar || 0)
  })

  const produkTerlaris: ProdukTerlarisItem[] = Object.entries(produkMap)
    .map(([nama_barang, total_terjual]) => ({
      nama_barang,
      total_terjual,
    }))
    .sort((a, b) => b.total_terjual - a.total_terjual)
    .slice(0, 5)

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 print:space-y-0 print:animate-none">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Report</h1>
          <p className="mt-2 text-slate-500 font-medium">Analisis mendalam mengenai performa penjualan dan stok rempah.</p>
        </div>

        <div className="flex gap-3">
           <PrintButton />
        </div>
      </header>

      <div className="rounded-[2.5rem] bg-white p-8 md:p-12 shadow-sm border border-slate-200/60 print:shadow-none print:border-none print:p-0">
        <div className="flex flex-col md:flex-row justify-between items-start gap-8 border-b border-slate-100 pb-10 mb-10">
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900">Summary Report</h2>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-slate-400 uppercase tracking-widest">
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Mode: {mode === 'monthly' ? 'Bulanan' : 'Mingguan'}
              </span>
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                Owner: {profile?.nama ?? '-'}
              </span>
            </div>
            <p className="text-sm font-medium text-slate-500">
               Periode: <span className="text-slate-900 font-bold">{range.start.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span> - <span className="text-slate-900 font-bold">{range.end.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </p>
          </div>

          <form
            className="flex flex-col sm:flex-row items-end gap-4 print:hidden bg-slate-50/50 p-4 rounded-3xl border border-slate-100"
            method="GET"
          >
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 px-1">Mode</label>
              <select
                name="mode"
                defaultValue={mode}
                className="w-full sm:w-auto px-4 py-2 bg-white rounded-xl border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              >
                <option value="weekly">Mingguan</option>
                <option value="monthly">Bulanan</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 px-1">Bulan</label>
              <input
                type="month"
                name="month"
                defaultValue={selectedMonth}
                className="w-full sm:w-auto px-4 py-2 bg-white rounded-xl border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>

            {mode === 'weekly' && (
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 px-1">Minggu</label>
                <select
                  name="week"
                  defaultValue={String(selectedWeek)}
                  className="w-full sm:w-auto px-4 py-2 bg-white rounded-xl border border-slate-200 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                >
                  {[1, 2, 3, 4, 5].map(w => (
                    <option key={w} value={w}>Minggu {w}</option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 active:scale-95 transition-all shadow-lg shadow-slate-900/10"
            >
              Filter
            </button>
          </form>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-12">
            {[
              { label: 'Total Transaksi', val: totalTransaksi, icon: 'TRX' },
              { label: 'Quantity Terjual', val: `${totalQty} unit`, icon: 'QTY' },
              { label: 'Total Omzet', val: `Rp ${totalOmzet.toLocaleString('id-ID')}`, icon: 'IDR', primary: true },
            ].map((stat, i) => (
              <div key={i} className={`p-6 rounded-3xl border transition-all ${stat.primary ? 'bg-emerald-500 border-emerald-400 shadow-xl shadow-emerald-500/20 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'}`}>
                <p className={`text-[10px] font-black uppercase tracking-widest ${stat.primary ? 'text-emerald-100' : 'text-slate-400'}`}>{stat.label}</p>
                <h3 className="mt-2 text-3xl font-black">{stat.val}</h3>
              </div>
            ))}
        </div>

        <div className="grid gap-8 md:grid-cols-2 mb-12">
          <div className="rounded-3xl border border-slate-100 p-8 space-y-6">
            <h3 className="text-xl font-bold flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs">🔥</span>
              Produk Terlaris
            </h3>
            <ul className="space-y-4">
              {produkTerlaris.length > 0 ? (
                produkTerlaris.map((item, i) => (
                  <li key={item.nama_barang} className="flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                       <span className="text-xs font-bold text-slate-300">0{i+1}</span>
                       <span className="text-sm font-bold text-slate-700">{item.nama_barang}</span>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-slate-50 text-[10px] font-black text-slate-500 border border-slate-100 group-hover:bg-emerald-50 group-hover:text-emerald-600 group-hover:border-emerald-100 transition-all font-mono tracking-tighter">
                       {item.total_terjual} terjual
                    </span>
                  </li>
                ))
              ) : (
                <p className="text-sm text-slate-400 italic">Belum ada data</p>
              )}
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-100 p-8 space-y-6 bg-slate-50/30">
            <h3 className="text-xl font-bold flex items-center gap-3">
               <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-xs">📝</span>
               Analisis Singkat
            </h3>
            <div className="space-y-4 text-sm leading-relaxed text-slate-600 font-medium">
              <p>
                Periode ini mencatat total keterlibatan sebanyak <strong className="text-slate-900">{totalTransaksi}</strong> transaksi yang menghasilkan volume penjualan sebesar <strong className="text-slate-900">{totalQty}</strong> unit.
              </p>
              <p>
                Total pendapatan ekonomi (omzet) mencapai angka signifikan <strong className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg whitespace-nowrap">Rp {totalOmzet.toLocaleString('id-ID')}</strong>.
              </p>
              <p>
                Analisis produk menunjukkan bahwa <strong className="text-slate-900 uppercase font-black tracking-tighter">{produkTerlaris[0]?.nama_barang ?? '-'}</strong> merupakan komoditas yang paling diminati oleh pasar saat ini.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-3 px-4">
             <span className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs">📊</span>
             Detail Ledger Transaksi
          </h3>

          <div className="overflow-hidden rounded-3xl border border-slate-100">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-8 py-4 text-[10px] font-black uppercase text-slate-400">Timestamp</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase text-slate-400">Barang</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase text-slate-400 text-center">Qty</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase text-slate-400 text-right">Pricing</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase text-slate-400 text-right font-bold text-slate-900">Total</th>
                    <th className="px-8 py-4 text-[10px] font-black uppercase text-slate-400 px-8">Identitas Pembeli</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {transaksi.length > 0 ? (
                    transaksi.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-8 py-4 text-xs font-bold text-slate-500 font-mono">
                          {new Date(item.tanggal).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-8 py-4 text-sm font-bold text-slate-800">
                          {barangMap[item.barang_id] ?? '-'}
                        </td>
                        <td className="px-8 py-4 text-sm font-black text-slate-900 text-center">
                          {item.qty_keluar}
                        </td>
                        <td className="px-8 py-4 text-xs font-bold text-slate-400 text-right whitespace-nowrap">
                          Rp {Number(item.harga_jual).toLocaleString('id-ID')}
                        </td>
                        <td className="px-8 py-4 text-sm font-black text-emerald-600 text-right whitespace-nowrap">
                          Rp {Number(item.total).toLocaleString('id-ID')}
                        </td>
                        <td className="px-8 py-4 text-xs font-bold text-slate-500 whitespace-nowrap italic">
                          {item.nama_pembeli || 'Customer Reguler'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-8 py-16 text-center text-sm font-bold text-slate-400 bg-slate-50/30"
                      >
                        Tidak ditemukan aktivitas transaksi pada range periode ini
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}