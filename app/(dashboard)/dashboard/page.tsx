import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import { Users, Target, ClipboardList, Award } from 'lucide-react'

async function getStats(supabase: ReturnType<typeof createClient>) {
  const [employees, kpiTargets, peSummaries, finalScores] = await Promise.all([
    supabase.from('employees').select('id, is_active', { count: 'exact' }),
    supabase.from('kpi_targets').select('id', { count: 'exact' }),
    supabase.from('pe_summary').select('id, status', { count: 'exact' }),
    supabase.from('final_scores').select('id', { count: 'exact' }),
  ])

  return {
    totalEmployees: employees.count ?? 0,
    activeEmployees: employees.data?.filter(e => e.is_active).length ?? 0,
    totalKpiTargets: kpiTargets.count ?? 0,
    totalPeSummaries: peSummaries.count ?? 0,
    approvedPe: peSummaries.data?.filter(p => p.status === 'approved').length ?? 0,
    totalFinalScores: finalScores.count ?? 0,
  }
}

async function getRecentEmployees(supabase: ReturnType<typeof createClient>) {
  const { data } = await supabase
    .from('employees')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5)
  return data ?? []
}

export default async function DashboardPage() {
  const supabase = createClient()
  const [stats, recentEmployees] = await Promise.all([
    getStats(supabase),
    getRecentEmployees(supabase),
  ])

  const statCards = [
    {
      title: 'พนักงานทั้งหมด',
      value: stats.totalEmployees,
      sub: `ใช้งานอยู่ ${stats.activeEmployees} คน`,
      icon: Users,
      color: 'blue',
    },
    {
      title: 'เป้าหมาย KPI',
      value: stats.totalKpiTargets,
      sub: 'รายการเป้าหมาย KPI',
      icon: Target,
      color: 'green',
    },
    {
      title: 'สรุปผล PE',
      value: stats.totalPeSummaries,
      sub: `อนุมัติแล้ว ${stats.approvedPe} รายการ`,
      icon: ClipboardList,
      color: 'purple',
    },
    {
      title: 'คะแนนสุดท้าย',
      value: stats.totalFinalScores,
      sub: 'รายการคะแนนประจำปี',
      icon: Award,
      color: 'orange',
    },
  ]

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  }

  return (
    <>
      <Header title="แดชบอร์ด" subtitle="ภาพรวมระบบบริหารผลการปฏิบัติงาน" />
      <main className="flex-1 p-6 space-y-6">

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon
            return (
              <div key={card.title} className="card flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${colorMap[card.color]}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{card.sub}</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Recent Employees */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-800">พนักงานล่าสุด</h2>
            <a href="/employees" className="text-sm text-blue-600 hover:underline">ดูทั้งหมด</a>
          </div>

          {recentEmployees.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">ยังไม่มีข้อมูลพนักงาน</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="table-th rounded-tl-lg">รหัสพนักงาน</th>
                    <th className="table-th">ชื่อ - นามสกุล</th>
                    <th className="table-th">ฝ่าย/แผนก</th>
                    <th className="table-th">ตำแหน่ง</th>
                    <th className="table-th rounded-tr-lg">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="table-td font-mono font-medium text-blue-700">{emp.emp_code}</td>
                      <td className="table-td font-medium">{emp.first_name} {emp.last_name}</td>
                      <td className="table-td text-gray-500">{emp.department ?? '-'}</td>
                      <td className="table-td text-gray-500">{emp.position ?? '-'}</td>
                      <td className="table-td">
                        {emp.is_active
                          ? <span className="badge-active">ใช้งาน</span>
                          : <span className="badge-inactive">ไม่ใช้งาน</span>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { href: '/kpi-targets', label: 'กำหนดเป้าหมาย KPI', desc: 'ตั้งค่าเป้าหมาย KPI สำหรับพนักงาน', color: 'border-blue-200 hover:border-blue-400' },
            { href: '/okr-targets', label: 'กำหนดเป้าหมาย OKR', desc: 'ตั้งค่า Objective & Key Results', color: 'border-green-200 hover:border-green-400' },
            { href: '/pe-summary', label: 'สรุปผลการประเมิน', desc: 'ดูสรุปผลและส่งรายงานการประเมิน', color: 'border-purple-200 hover:border-purple-400' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`card border-2 ${link.color} transition-colors cursor-pointer hover:shadow-md`}
            >
              <p className="font-semibold text-gray-800 text-sm">{link.label}</p>
              <p className="text-xs text-gray-500 mt-1">{link.desc}</p>
            </a>
          ))}
        </div>
      </main>
    </>
  )
}
