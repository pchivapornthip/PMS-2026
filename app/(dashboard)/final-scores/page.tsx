import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import FinalScoreClient from './FinalScoreClient'

export default async function FinalScoresPage() {
  const supabase = createClient()
  const [{ data: scores }, { data: employees }] = await Promise.all([
    supabase.from('final_scores').select('*, employees(emp_code, first_name, last_name, department)').order('period_year', { ascending: false }),
    supabase.from('employees').select('id, emp_code, first_name, last_name').eq('is_active', true).order('emp_code'),
  ])

  return (
    <>
      <Header title="คะแนนสุดท้าย" subtitle="สรุปคะแนนประจำปีและอัตราโบนัส" />
      <main className="flex-1 p-6">
        <FinalScoreClient initialData={scores ?? []} employees={employees ?? []} />
      </main>
    </>
  )
}
