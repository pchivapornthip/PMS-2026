import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import EvaluationClient from './EvaluationClient'

export default async function EvaluationPage() {
  const supabase = createClient()
  const [{ data: scores }, { data: employees }, { data: behaviors }] = await Promise.all([
    supabase.from('evaluation_scores').select('*, employees!evaluation_scores_employee_id_fkey(emp_code, first_name, last_name), behavior_targets(behavior_name, weight)').order('created_at', { ascending: false }),
    supabase.from('employees').select('id, emp_code, first_name, last_name').eq('is_active', true).order('emp_code'),
    supabase.from('behavior_targets').select('id, behavior_name, weight').eq('is_active', true).order('behavior_name'),
  ])

  return (
    <>
      <Header title="การประเมินพฤติกรรม" subtitle="บันทึกคะแนนประเมินพฤติกรรมประจำปี" />
      <main className="flex-1 p-6">
        <EvaluationClient initialData={scores ?? []} employees={employees ?? []} behaviors={behaviors ?? []} />
      </main>
    </>
  )
}
