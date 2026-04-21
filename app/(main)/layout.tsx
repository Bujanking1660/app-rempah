import { redirect } from 'next/navigation'
import { ReactNode } from 'react'
import { createClient } from '@/lib/supabase/server'
import AppSidebar from '@/components/app_sidebar'
import LogoutButton from '@/components/logout_btn'

export default async function MainLayout({
  children,
}: {
  children: ReactNode
}) {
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
    <div className="min-h-screen bg-[#f8fafc] md:flex font-sans">
      <AppSidebar
        nama={profile?.nama ?? 'User'}
        role={profile?.role ?? '-'}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-10 glass border-b border-slate-200/50">
          <div className="flex items-center justify-between px-4 py-4 md:px-8 md:py-5">
            {/* Spacer for hamburger button on mobile */}
            <div className="ml-10 md:ml-0">
              <h2 className="text-xs md:text-sm font-bold text-slate-400 uppercase tracking-widest">Workspace</h2>
              <h1 className="text-base md:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">
                Sistem Kelola Rempah
              </h1>
            </div>

            <div className="flex items-center gap-2 md:gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-500 text-xs font-medium border border-slate-200">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Status
              </div>
              <div className="hidden sm:block h-8 w-[1px] bg-slate-200 mx-2" />
              <LogoutButton />
            </div>
          </div>
        </header>

        <main className="flex-1 relative overflow-y-auto">
          <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none opacity-40" />
          <div className="relative p-4 md:p-8 lg:p-12">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}