import { createClient } from '@/lib/supabase/server'
import Header from '@/components/Header'
import { ScrollText, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react'

const ACTION_LABELS: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  submit: { label: 'ส่งอนุมัติ', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  approve: { label: 'อนุมัติ', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  reject: { label: 'ปฏิเสธ', color: 'bg-red-100 text-red-700', icon: XCircle },
  revise: { label: 'แก้ไข', color: 'bg-blue-100 text-blue-700', icon: RefreshCw },
}

const REF_TYPE_LABELS: Record<string, string> = {
  pe_summary: 'สรุป PE',
  final_score: 'คะแนนสุดท้าย',
}

export default async function ApprovalLogPage() {
  const supabase = createClient()
  const { data: logs } = await supabase
    .from('approval_log')
    .select(`
      *,
      emp:employees!approval_log_employee_id_fkey(emp_code, first_name, last_name),
      approver:employees!approval_log_approver_id_fkey(emp_code, first_name, last_name)
    `)
    .order('created_at', { ascending: false })

  return (
    <>
      <Header title="บันทึกการอนุมัติ" subtitle="ประวัติการส่งและอนุมัติในระบบ" />
      <main className="flex-1 p-6">
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="table-th">วันที่/เวลา</th>
                  <th className="table-th">พนักงาน</th>
                  <th className="table-th">ผู้อนุมัติ</th>
                  <th className="table-th">ประเภท</th>
                  <th className="table-th">การดำเนินการ</th>
                  <th className="table-th">หมายเหตุ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(!logs || logs.length === 0) ? (
                  <tr><td colSpan={6} className="py-16 text-center">
                    <ScrollText className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm text-gray-400">ไม่พบบันทึกการอนุมัติ</p>
                  </td></tr>
                ) : logs.map((log) => {
                  const action = ACTION_LABELS[log.action] ?? { label: log.action, color: 'bg-gray-100 text-gray-700', icon: Clock }
                  const ActionIcon = action.icon
                  const emp = (log as Record<string, unknown>).emp as { emp_code: string; first_name: string; last_name: string } | null
                  const approver = (log as Record<string, unknown>).approver as { emp_code: string; first_name: string; last_name: string } | null
                  return (
                    <tr key={log.id} className="hover:bg-gray-50/50">
                      <td className="table-td text-gray-500 whitespace-nowrap text-xs">
                        {new Date(log.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                        <br />
                        {new Date(log.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="table-td">
                        {emp ? <span><span className="font-mono text-xs text-blue-700">{emp.emp_code}</span> {emp.first_name} {emp.last_name}</span> : '-'}
                      </td>
                      <td className="table-td">
                        {approver ? <span><span className="font-mono text-xs text-blue-700">{approver.emp_code}</span> {approver.first_name} {approver.last_name}</span> : '-'}
                      </td>
                      <td className="table-td">
                        <span className="inline-block px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700 font-medium">
                          {REF_TYPE_LABELS[log.reference_type] ?? log.reference_type}
                        </span>
                      </td>
                      <td className="table-td">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${action.color}`}>
                          <ActionIcon className="w-3 h-3" />{action.label}
                        </span>
                      </td>
                      <td className="table-td text-gray-500 max-w-[250px]"><p className="truncate">{log.remarks ?? '-'}</p></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
            รายการทั้งหมด {logs?.length ?? 0} รายการ
          </div>
        </div>
      </main>
    </>
  )
}
