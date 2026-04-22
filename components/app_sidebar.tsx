'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { 
  LayoutDashboard, 
  Package, 
  Inbox, 
  ArrowRightLeft, 
  FileText, 
  Menu,
  X,
  Store
} from 'lucide-react'

type Props = {
  nama: string
  role: string
}

export default function AppSidebar({ nama, role }: Props) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  // Close sidebar on route change on mobile
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const ownerMenus = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/barang', label: 'Barang', icon: Package },
    { href: '/barang_masuk', label: 'Barang Masuk', icon: Inbox },
    { href: '/transaksi', label: 'Transaksi', icon: ArrowRightLeft },
    { href: '/report', label: 'Report', icon: FileText },
  ]

  const petugasMenus = [
    { href: '/petugas', label: 'Data Barang', icon: Package },
  ]

  const menus = role === 'petugas' ? petugasMenus : ownerMenus

  return (
    <>
      {/* Mobile Hamburger Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-white/50 backdrop-blur-md border border-white/20 shadow-sm text-slate-700 hover:bg-white transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Content */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 md:w-64 bg-white/80 backdrop-blur-xl border-r border-slate-200/50 flex flex-col transition-transform duration-300 ease-in-out md:transition-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:sticky md:top-0 md:h-screen
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl shadow-lg shadow-emerald-500/20">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">Rempah App</h1>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-emerald-600">
                Sistem Kelola
              </p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="md:hidden p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* User Profile */}
        <div className="px-6 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200/60 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-100 to-teal-50 flex items-center justify-center border border-emerald-200/50">
              <span className="text-emerald-700 font-bold text-sm">
                {nama.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{nama}</p>
              <p className="text-xs font-medium text-emerald-600 capitalize">{role}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto">
          <div className="mb-3 px-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Menu Utama</p>
          </div>
          <ul className="space-y-1">
            {menus.map((menu) => {
              const isActive = pathname === menu.href || pathname?.startsWith(menu.href + '/')
              const Icon = menu.icon
              return (
                <li key={menu.href}>
                  <Link
                    href={menu.href}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-100/50 ring-1 ring-emerald-200/50' 
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                    `}
                  >
                    <Icon size={18} className={isActive ? 'text-emerald-600' : 'text-slate-400'} />
                    {menu.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        
        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <p className="text-xs text-center text-slate-400 font-medium">
            &copy; {new Date().getFullYear()} Rempah App
          </p>
        </div>
      </aside>
    </>
  )
}