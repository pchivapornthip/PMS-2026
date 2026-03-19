import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import PeSummaryClient from './PeSummaryClient'

export default async function PeSummaryPage() {
  const supabase = createClient()
  const [{ data: summaries }, { data: employees }] = await Promise.all([
    supabase.from('pe_summary').select('*, employees(emp_code, first_name, last_name)').order('period_year', { ascending: false }),
    supabase.from('employees').select('id, emp_code, first_name, last_name').eq('is_active', true).order('emp_code'),
  ])

  return (
    <>
      <Header title="สรุปผลการประเมิน PE" subtitle="สรุปคะแนนและอนุมัติผลการประเมินประจำงวด" />
      <main className="flex-1 p-6">
        <PeSummaryClient initialData={summaries ?? []} employees={employees ?? []} />
      </main>
    </>
  )
}
