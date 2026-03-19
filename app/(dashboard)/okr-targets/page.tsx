import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import OkrTargetClient from './OkrTargetClient'

export default async function OkrTargetsPage() {
  const supabase = createClient()
  const [{ data: okrTargets }, { data: employees }] = await Promise.all([
    supabase.from('okr_targets').select('*, employees(emp_code, first_name, last_name)').order('period_year', { ascending: false }),
    supabase.from('employees').select('id, emp_code, first_name, last_name').eq('is_active', true).order('emp_code'),
  ])

  return (
    <>
      <Header title="เป้าหมาย OKR" subtitle="กำหนด Objectives & Key Results สำหรับพนักงาน" />
      <main className="flex-1 p-6">
        <OkrTargetClient initialData={okrTargets ?? []} employees={employees ?? []} />
      </main>
    </>
  )
}
