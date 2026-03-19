import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import BehaviorClient from './BehaviorClient'

export default async function BehaviorPage() {
  const supabase = createClient()
  const { data: behaviors } = await supabase
    .from('behavior_targets')
    .select('*')
    .order('period_year', { ascending: false })
    .order('behavior_name')

  return (
    <>
      <Header title="พฤติกรรมองค์กร" subtitle="กำหนดพฤติกรรมที่คาดหวังสำหรับการประเมิน" />
      <main className="flex-1 p-6">
        <BehaviorClient initialData={behaviors ?? []} />
      </main>
    </>
  )
}
