import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import KpiResultClient from './KpiResultClient'

export default async function KpiResultsPage() {
  const supabase = createClient()
  const [{ data: results }, { data: kpiTargets }, { data: employees }] = await Promise.all([
    supabase.from('kpi_results').select('*, kpi_targets(kpi_name, period_year, period_half), employees(emp_code, first_name, last_name)').order('created_at', { ascending: false }),
    supabase.from('kpi_targets').select('id, kpi_name, period_year, period_half, employee_id').order('kpi_name'),
    supabase.from('employees').select('id, emp_code, first_name, last_name').eq('is_active', true).order('emp_code'),
  ])

  return (
    <>
      <Header title="ผลการปฏิบัติงาน KPI" subtitle="บันทึกผลการปฏิบัติงานจริงเทียบกับเป้าหมาย KPI" />
      <main className="flex-1 p-6">
        <KpiResultClient initialData={results ?? []} kpiTargets={kpiTargets ?? []} employees={employees ?? []} />
      </main>
    </>
  )
}
