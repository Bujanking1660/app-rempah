import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { updateBarang } from '../../actions'

type PageProps = {
  params: Promise<{
    id: string
  }>
}

export default async function EditBarangPage({ params }: PageProps) {
  const { id } = await params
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

  if (profile?.role !== 'owner') {
    redirect('/barang')
  }

  const { data: barang, error } = await supabase
    .from('barang')
    .select('id_barang, nama_barang, harga, jenis_stok, is_active')
    .eq('id_barang', Number(id))
    .single()

  if (error || !barang) {
    redirect('/barang')
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Edit Barang</h1>
          <p className="mt-2 text-slate-500 font-medium italic">Modifikasi detail master data rempah ID: #{barang.id_barang}</p>
        </div>

        <Link
          href="/barang"
          className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-900 hover:border-slate-900 transition-all active:scale-95"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Link>
      </header>

      <div className="rounded-[2.5rem] bg-white p-8 md:p-10 shadow-sm border border-slate-200/60 transition-all hover:shadow-md">
        <form action={updateBarang} className="space-y-8">
          <input type="hidden" name="id_barang" value={barang.id_barang} />

          <div className="grid gap-8">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Nama Rempah</label>
              <input
                type="text"
                name="nama_barang"
                defaultValue={barang.nama_barang}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner"
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Harga Satuan (Rp)</label>
                <input
                  type="number"
                  name="harga"
                  min="0"
                  defaultValue={Number(barang.harga)}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Packaging / Unit</label>
                <div className="relative">
                  <select
                    name="jenis_stok"
                    defaultValue={barang.jenis_stok}
                    className="w-full pl-5 pr-10 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner appearance-none"
                    required
                  >
                    <option value="karung">Karung</option>
                    <option value="ball">Ball</option>
                    <option value="kardus">Kardus</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Status Keaktifan</label>
              <div className="relative">
                <select
                  name="is_active"
                  defaultValue={String(barang.is_active)}
                  className="w-full pl-5 pr-10 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-bold focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-inner appearance-none"
                >
                  <option value="true">✅ Aktif</option>
                  <option value="false">❌ Nonaktif</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full py-5 bg-slate-900 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-slate-800 hover:-translate-y-0.5 active:scale-[0.98] transition-all shadow-xl shadow-slate-900/10"
            >
              Update Database Barang
            </button>
            <p className="mt-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
               Pembaruan data akan segera berdampak pada seluruh modul transaksi dan laporan.
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}