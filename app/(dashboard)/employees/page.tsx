import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import EmployeeClient from './EmployeeClient'

export default async function EmployeesPage() {
  const supabase = createClient()
  const { data: employees } = await supabase
    .from('employees')
    .select('*')
    .order('emp_code')

  return (
    <>
      <Header title="ข้อมูลพนักงาน" subtitle="จัดการข้อมูลพนักงานในระบบ" />
      <main className="flex-1 p-6">
        <EmployeeClient initialEmployees={employees ?? []} />
      </main>
    </>
  )
}
