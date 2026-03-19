import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import OkrResultClient from './OkrResultClient'

export default async function OkrResultsPage() {
  const supabase = createClient()
  const [{ data: results }, { data: okrTargets }, { data: employees }] = await Promise.all([
    supabase.from('okr_results').select('*, okr_targets(objective, key_result, period_year, period_quarter), employees(emp_code, first_name, last_name)').order('created_at', { ascending: false }),
    supabase.from('okr_targets').select('id, objective, key_result, period_year, period_quarter, employee_id').order('objective'),
    supabase.from('employees').select('id, emp_code, first_name, last_name').eq('is_active', true).order('emp_code'),
  ])

  return (
    <>
      <Header title="ผลการดำเนินงาน OKR" subtitle="บันทึกผลการดำเนินงานตาม Key Results" />
      <main className="flex-1 p-6">
        <OkrResultClient initialData={results ?? []} okrTargets={okrTargets ?? []} employees={employees ?? []} />
      </main>
    </>
  )
}
