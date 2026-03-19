'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard,
  Users,
  Target,
  TrendingUp,
  CheckSquare,
  BarChart2,
  Star,
  ClipboardList,
  Award,
  ScrollText,
  LogOut,
  ChevronRight,
} from 'lucide-react'

const navItems = [
  { href: '/dashboard', label: 'แดชบอร์ด', icon: LayoutDashboard },
  { href: '/employees', label: 'ข้อมูลพนักงาน', icon: Users },
  { href: '/kpi-targets', label: 'เป้าหมาย KPI', icon: Target },
  { href: '/kpi-results', label: 'ผลการปฏิบัติงาน KPI', icon: TrendingUp },
  { href: '/okr-targets', label: 'เป้าหมาย OKR', icon: CheckSquare },
  { href: '/okr-results', label: 'ผลการดำเนินงาน OKR', icon: BarChart2 },
  { href: '/behavior', label: 'พฤติกรรมองค์กร', icon: Star },
  { href: '/evaluation', label: 'การประเมินพฤติกรรม', icon: ClipboardList },
  { href: '/pe-summary', label: 'สรุปผลการประเมิน PE', icon: Award },
  { href: '/final-scores', label: 'คะแนนสุดท้าย', icon: ScrollText },
  { href: '/approval-log', label: 'บันทึกการอนุมัติ', icon: ScrollText },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-100 flex flex-col z-50 shadow-sm">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
        <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
          <LayoutDashboard className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900 leading-tight">ระบบ PMS</p>
          <p className="text-xs text-gray-400">ปี 2026</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">เมนูหลัก</p>
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href))

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 group ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                  <span className="flex-1 truncate">{item.label}</span>
                  {isActive && <ChevronRight className="w-3 h-3 text-blue-400" />}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-red-50 hover:text-red-600 transition-all duration-150 w-full group"
        >
          <LogOut className="w-4 h-4 text-gray-400 group-hover:text-red-500" />
          <span>ออกจากระบบ</span>
        </button>
      </div>
    </aside>
  )
}
