import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import LogoutButton from '@/components/logout-btn'

export default async function DashboardPage() {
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

    return (
        <main className="min-h-screen bg-slate-50 p-6">
            <div className="mx-auto max-w-5xl">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Dashboard</h1>
                        <p className="mt-2 text-slate-600">
                            Halo, {profile?.nama ?? 'User'} ({profile?.role ?? '-'})
                        </p>
                    </div>

                    <LogoutButton />
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                    <div className="rounded-2xl bg-white p-4 shadow">
                        <h2 className="font-semibold">Barang</h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Kelola data barang.
                        </p>
                        <Link
                            href="/barang"
                            className="mt-4 inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm text-white"
                        >
                            Lihat Barang
                        </Link>
                    </div>

                    <div className="rounded-2xl bg-white p-4 shadow">
                        <h2 className="font-semibold">Barang Masuk</h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Catat stok masuk.
                        </p>
                        <Link
                            href="/barang_masuk"
                            className="mt-4 inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm text-white"
                        >
                            Lihat Barang Masuk
                        </Link>
                    </div>

                    <div className="rounded-2xl bg-white p-4 shadow">
                        <h2 className="font-semibold">Transaksi</h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Catat penjualan barang.
                        </p>
                    </div>
                </div>
            </div>
        </main>
    )
}