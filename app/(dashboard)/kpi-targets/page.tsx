import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import KpiTargetClient from './KpiTargetClient'

export default async function KpiTargetsPage() {
  const supabase = createClient()
  const [{ data: kpiTargets }, { data: employees }] = await Promise.all([
    supabase.from('kpi_targets').select('*, employees(emp_code, first_name, last_name)').order('period_year', { ascending: false }).order('emp_code', { referencedTable: 'employees' }),
    supabase.from('employees').select('id, emp_code, first_name, last_name').eq('is_active', true).order('emp_code'),
  ])

  return (
    <>
      <Header title="เป้าหมาย KPI" subtitle="กำหนดและจัดการเป้าหมาย KPI สำหรับพนักงาน" />
      <main className="flex-1 p-6">
        <KpiTargetClient initialData={kpiTargets ?? []} employees={employees ?? []} />
      </main>
    </>
  )
}
