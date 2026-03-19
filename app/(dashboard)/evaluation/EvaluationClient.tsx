'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Pencil, Trash2, X, ClipboardList } from 'lucide-react'

interface Employee { id: string; emp_code: string; first_name: string; last_name: string }
interface Behavior { id: string; behavior_name: string; weight: number }
interface EvaluationScore {
  id: string; employee_id: string; behavior_target_id: string; period_year: number; score: number|null; evaluator_id: string|null; remarks: string|null
  employees?: { emp_code: string; first_name: string; last_name: string } | null
  behavior_targets?: { behavior_name: string; weight: number } | null
}

const emptyForm = { employee_id: '', behavior_target_id: '', period_year: new Date().getFullYear(), score: '', evaluator_id: '', remarks: '' }

export default function EvaluationClient({ initialData, employees, behaviors }: { initialData: EvaluationScore[]; employees: Employee[]; behaviors: Behavior[] }) {
  const supabase = createClient()
  const [data, setData] = useState<EvaluationScore[]>(initialData)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<EvaluationScore | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [filterYear, setFilterYear] = useState('')
  const [filterEmp, setFilterEmp] = useState('')

  const filtered = data.filter(d =>
    (!filterYear || d.period_year === Number(filterYear)) &&
    (!filterEmp || d.employee_id === filterEmp)
  )

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setError(''); setShowModal(true) }
  const openEdit = (item: EvaluationScore) => {
    setForm({ employee_id: item.employee_id, behavior_target_id: item.behavior_target_id, period_year: item.period_year, score: item.score?.toString() ?? '', evaluator_id: item.evaluator_id ?? '', remarks: item.remarks ?? '' })
    setEditingId(item.id); setError(''); setShowModal(true)
  }

  const handleSave = async () => {
    setError('')
    if (!form.employee_id || !form.behavior_target_id) { setError('กรุณาเลือกพนักงานและพฤติกรรม'); return }
    setSaving(true)
    const payload = { employee_id: form.employee_id, behavior_target_id: form.behavior_target_id, period_year: form.period_year, score: form.score ? Number(form.score) : null, evaluator_id: form.evaluator_id || null, remarks: form.remarks || null }
    if (editingId) {
      const { data: updated, error: err } = await supabase.from('evaluation_scores').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editingId).select('*, employees!evaluation_scores_employee_id_fkey(emp_code, first_name, last_name), behavior_targets(behavior_name, weight)').single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => prev.map(d => d.id === editingId ? updated as unknown as EvaluationScore : d))
    } else {
      const { data: created, error: err } = await supabase.from('evaluation_scores').insert(payload).select('*, employees!evaluation_scores_employee_id_fkey(emp_code, first_name, last_name), behavior_targets(behavior_name, weight)').single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => [created as unknown as EvaluationScore, ...prev])
    }
    setSaving(false); setShowModal(false)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await supabase.from('evaluation_scores').delete().eq('id', deleteTarget.id)
    setData(prev => prev.filter(d => d.id !== deleteTarget.id))
    setShowDeleteModal(false)
  }

  const scoreColor = (score: number|null) => {
    if (!score) return 'text-gray-400'
    if (score >= 90) return 'text-green-700 font-bold'
    if (score >= 70) return 'text-green-600'
    if (score >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-3 flex-wrap">
          <select className="input-field w-auto min-w-[180px]" value={filterEmp} onChange={e => setFilterEmp(e.target.value)}>
            <option value="">พนักงานทั้งหมด</option>
            {employees.map(e => <option key={e.id} value={e.id}>{e.emp_code} - {e.first_name} {e.last_name}</option>)}
          </select>
          <select className="input-field w-auto" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
            <option value="">ทุกปี</option>
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> เพิ่มคะแนนประเมิน</button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="table-th">พนักงาน</th>
                <th className="table-th">พฤติกรรม</th>
                <th className="table-th text-right">น้ำหนัก (%)</th>
                <th className="table-th">ปี</th>
                <th className="table-th text-right">คะแนน</th>
                <th className="table-th">หมายเหตุ</th>
                <th className="table-th text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-16 text-center">
                  <ClipboardList className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                  <p className="text-sm text-gray-400">ไม่พบคะแนนการประเมิน</p>
                </td></tr>
              ) : filtered.map(item => (
                <tr key={item.id} className="hover:bg-gray-50/50">
                  <td className="table-td"><span className="text-blue-700 font-mono text-xs">{item.employees?.emp_code}</span> {item.employees?.first_name} {item.employees?.last_name}</td>
                  <td className="table-td font-medium">{item.behavior_targets?.behavior_name}</td>
                  <td className="table-td text-right">{item.behavior_targets?.weight}%</td>
                  <td className="table-td">{item.period_year}</td>
                  <td className="table-td text-right"><span className={scoreColor(item.score)}>{item.score ?? '-'}</span></td>
                  <td className="table-td text-gray-500 max-w-[200px]"><p className="truncate">{item.remarks ?? '-'}</p></td>
                  <td className="table-td">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => { setDeleteTarget(item); setShowDeleteModal(true) }} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">แสดง {filtered.length} จาก {data.length} รายการ</div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-base font-semibold">{editingId ? 'แก้ไขคะแนน' : 'เพิ่มคะแนนประเมิน'}</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label-field">พนักงาน <span className="text-red-500">*</span></label>
                <select className="input-field" value={form.employee_id} onChange={e => setForm(f => ({ ...f, employee_id: e.target.value }))}>
                  <option value="">-- เลือกพนักงาน --</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.emp_code} - {e.first_name} {e.last_name}</option>)}
                </select>
              </div>
              <div>
                <label className="label-field">พฤติกรรม <span className="text-red-500">*</span></label>
                <select className="input-field" value={form.behavior_target_id} onChange={e => setForm(f => ({ ...f, behavior_target_id: e.target.value }))}>
                  <option value="">-- เลือกพฤติกรรม --</option>
                  {behaviors.map(b => <option key={b.id} value={b.id}>{b.behavior_name} (น้ำหนัก {b.weight}%)</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-field">ปี</label>
                  <select className="input-field" value={form.period_year} onChange={e => setForm(f => ({ ...f, period_year: Number(e.target.value) }))}>
                    {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-field">คะแนน (0-100)</label>
                  <input type="number" className="input-field" value={form.score} onChange={e => setForm(f => ({ ...f, score: e.target.value }))} min={0} max={100} />
                </div>
              </div>
              <div>
                <label className="label-field">ผู้ประเมิน</label>
                <select className="input-field" value={form.evaluator_id} onChange={e => setForm(f => ({ ...f, evaluator_id: e.target.value }))}>
                  <option value="">-- เลือกผู้ประเมิน --</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.emp_code} - {e.first_name} {e.last_name}</option>)}
                </select>
              </div>
              <div>
                <label className="label-field">หมายเหตุ</label>
                <textarea className="input-field" rows={2} value={form.remarks} onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} />
              </div>
              {error && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2.5 text-sm text-red-700">{error}</div>}
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
              <button onClick={() => setShowModal(false)} className="btn-secondary">ยกเลิก</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? 'กำลังบันทึก...' : 'บันทึก'}</button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && deleteTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4"><Trash2 className="w-6 h-6 text-red-600" /></div>
            <h3 className="font-semibold text-gray-900 mb-1">ยืนยันการลบ?</h3>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowDeleteModal(false)} className="btn-secondary flex-1">ยกเลิก</button>
              <button onClick={handleDelete} className="btn-danger flex-1">ลบ</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
