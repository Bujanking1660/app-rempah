import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import SalesChart from '@/components/dashboard/sales-chart'

type ChartItem = {
  tanggal: string
  omzet: number
}

type TopProdukRow = {
  nama_barang: string
  total_terjual: number
}

function formatDateLabel(date: Date) {
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
  })
}

function formatDateOnly(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { count: totalBarang } = await supabase
    .from('barang')
    .select('*', { count: 'exact', head: true })

  const { data: stokData } = await supabase
    .from('barang')
    .select('stok')

  const totalStok =
    stokData?.reduce((sum, item) => sum + (item.stok || 0), 0) || 0

  const today = new Date()
  const todayStr = formatDateOnly(today)

  const { data: transaksiToday } = await supabase
    .from('transaksi')
    .select('qty_keluar, total')
    .gte('tanggal', `${todayStr}T00:00:00`)
    .lte('tanggal', `${todayStr}T23:59:59`)

  const totalTransaksi = transaksiToday?.length || 0

  const totalOmzet =
    transaksiToday?.reduce((sum, item) => sum + Number(item.total || 0), 0) || 0

  const { data: topProdukData } = await supabase
    .from('v_produk_terlaris')
    .select('nama_barang, total_terjual')
    .order('total_terjual', { ascending: false })
    .limit(3)

  const topProduk = ((topProdukData ?? []) as TopProdukRow[]).map((item) => ({
    nama_barang: item.nama_barang,
    total_terjual: Number(item.total_terjual || 0),
  }))

  const { data: stokMenipis } = await supabase
    .from('barang')
    .select('nama_barang, stok')
    .lte('stok', 5)
    .order('stok', { ascending: true })

  const startDate = new Date()
  startDate.setDate(today.getDate() - 6)
  const startDateStr = formatDateOnly(startDate)

  const { data: transaksi7Hari } = await supabase
    .from('transaksi')
    .select('tanggal, total')
    .gte('tanggal', `${startDateStr}T00:00:00`)
    .order('tanggal', { ascending: true })

  const chartMap: Record<string, number> = {}

  for (let i = 0; i < 7; i++) {
    const d = new Date(startDate)
    d.setDate(startDate.getDate() + i)
    chartMap[formatDateOnly(d)] = 0
  }

  transaksi7Hari?.forEach((item) => {
    const dateKey = item.tanggal.split('T')[0]
    if (chartMap[dateKey] !== undefined) {
      chartMap[dateKey] += Number(item.total || 0)
    }
  })

  const chartData: ChartItem[] = Object.entries(chartMap).map(([date, omzet]) => {
    const d = new Date(date)
    return {
      tanggal: formatDateLabel(d),
      omzet,
    }
  })

  return (
    <div className="space-y-6 md:space-y-10 animate-in fade-in duration-700">
      <header>
        <h1 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">Dashboard</h1>
        <p className="mt-1 md:mt-2 text-sm md:text-base text-slate-500 font-medium">
          Ringkasan data penjualan dan stok barang yang diperbarui secara real-time.
        </p>
      </header>

      <div className="grid gap-4 md:gap-6 grid-cols-2 lg:grid-cols-4">
        {[
          { 
            label: 'Total Barang', 
            val: totalBarang ?? 0, 
            sub: 'Unit terdaftar',
            icon: (
              <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            )
          },
          { 
            label: 'Total Stok', 
            val: totalStok, 
            sub: 'Volume gudang',
            icon: (
              <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            )
          },
          { 
            label: 'Transaksi', 
            val: totalTransaksi, 
            sub: 'Hari ini',
            icon: (
              <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            )
          },
          { 
            label: 'Omzet', 
            val: `Rp ${totalOmzet.toLocaleString('id-ID')}`, 
            sub: 'Pendapatan hari ini',
            icon: (
              <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )
          },
        ].map((stat, i) => (
          <div key={i} className="group relative overflow-hidden rounded-2xl md:rounded-3xl bg-white p-4 md:p-8 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 border border-slate-100">
            <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-slate-50 rounded-full transition-all group-hover:scale-150 group-hover:bg-slate-100/50" />
            <div className="relative flex items-center justify-between mb-4">
              <div className="p-3 rounded-2xl bg-slate-50 transition-colors group-hover:bg-white">{stat.icon}</div>
              <div className="text-xs font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg">+12.5%</div>
            </div>
            <div className="relative">
              <p className="text-xs md:text-sm font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
              <h2 className="mt-1 text-xl md:text-3xl font-black text-slate-900">{stat.val}</h2>
              <p className="mt-1 text-[10px] md:text-xs text-slate-500 font-medium">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-[2rem] bg-white p-8 shadow-sm border border-slate-100">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Performa Omzet</h2>
              <p className="text-sm text-slate-500 font-medium">Tren pendapatan dalam 7 hari terakhir</p>
            </div>
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <div className="w-3 h-3 rounded-full bg-slate-200" />
            </div>
          </div>
          <div className="h-[300px]">
            <SalesChart data={chartData} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] bg-white p-8 shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Produk Terlaris</h2>
            <ul className="space-y-4">
              {topProduk.length > 0 ? (
                topProduk.map((item, i) => (
                  <li key={i} className="flex items-center gap-4 group">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-sm font-bold text-slate-600 transition-colors group-hover:bg-emerald-50 group-hover:text-emerald-600">
                      #{i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800">{item.nama_barang}</p>
                      <p className="text-xs text-slate-500 font-medium">{item.total_terjual} unit terjual</p>
                    </div>
                    <div className="w-12 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${100 - i * 20}%` }} />
                    </div>
                  </li>
                ))
              ) : (
                <p className="text-sm text-slate-400 py-4 text-center italic">Data belum tersedia</p>
              )}
            </ul>
          </div>

          <div className="rounded-[2rem] bg-emerald-900 p-8 shadow-xl shadow-emerald-900/20 text-white relative overflow-hidden">
             <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
             <h2 className="text-xl font-bold mb-4 relative">Stok Menipis</h2>
             <div className="space-y-4 relative">
                {stokMenipis && stokMenipis.length > 0 ? (
                  stokMenipis.slice(0, 3).map((item, i) => (
                    <div key={i} className="flex justify-between items-center p-3 rounded-2xl bg-white/10 border border-white/5 backdrop-blur-sm">
                      <span className="text-sm font-medium">{item.nama_barang}</span>
                      <span className="px-2 py-1 rounded-lg bg-rose-500 text-[10px] font-black uppercase tracking-wider">{item.stok} unit</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-emerald-300 italic">Semua stok aman</p>
                )}
             </div>
             <Link href="/barang" className="mt-6 flex items-center justify-center w-full py-3 rounded-2xl bg-white text-emerald-900 text-sm font-bold hover:bg-emerald-50 transition-colors">
                Kelola Stok
             </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:gap-6 grid-cols-2 md:grid-cols-4">
        {[
          { color: 'emerald', label: 'Barang', sub: 'Master data', href: '/barang' },
          { color: 'blue', label: 'Inbound', sub: 'Stok masuk', href: '/barang_masuk' },
          { color: 'purple', label: 'Sales', sub: 'Transaksi', href: '/transaksi' },
          { color: 'slate', label: 'Reports', sub: 'Analytics', href: '/report' },
        ].map((item, i) => (
          <Link key={i} href={item.href} className="group p-1 rounded-[2rem] transition-all hover:scale-[1.02]">
            <div className="h-full bg-white p-6 rounded-[1.85rem] border border-slate-100 shadow-sm transition-all group-hover:shadow-lg flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center transition-colors group-hover:bg-emerald-500`}>
                <svg className="w-6 h-6 text-emerald-600 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-slate-900">{item.label}</h3>
                <p className="text-xs text-slate-500 font-medium">{item.sub}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}