'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Pencil, Trash2, X, BarChart2 } from 'lucide-react'

interface OkrTarget { id: string; objective: string; key_result: string; period_year: number; period_quarter: number; employee_id: string }
interface Employee { id: string; emp_code: string; first_name: string; last_name: string }
interface OkrResult {
  id: string; okr_target_id: string; employee_id: string; actual_value: number|null; score: number|null; remarks: string|null
  okr_targets?: { objective: string; key_result: string; period_year: number; period_quarter: number } | null
  employees?: { emp_code: string; first_name: string; last_name: string } | null
}

const emptyForm = { okr_target_id: '', employee_id: '', actual_value: '', score: '', remarks: '' }

export default function OkrResultClient({ initialData, okrTargets, employees }: { initialData: OkrResult[]; okrTargets: OkrTarget[]; employees: Employee[] }) {
  const supabase = createClient()
  const [data, setData] = useState<OkrResult[]>(initialData)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<OkrResult | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setError(''); setShowModal(true) }
  const openEdit = (item: OkrResult) => {
    setForm({ okr_target_id: item.okr_target_id, employee_id: item.employee_id, actual_value: item.actual_value?.toString() ?? '', score: item.score?.toString() ?? '', remarks: item.remarks ?? '' })
    setEditingId(item.id); setError(''); setShowModal(true)
  }

  const handleSave = async () => {
    setError('')
    if (!form.okr_target_id || !form.employee_id) { setError('กรุณาเลือก OKR และพนักงาน'); return }
    setSaving(true)
    const payload = { okr_target_id: form.okr_target_id, employee_id: form.employee_id, actual_value: form.actual_value ? Number(form.actual_value) : null, score: form.score ? Number(form.score) : null, remarks: form.remarks || null }
    if (editingId) {
      const { data: updated, error: err } = await supabase.from('okr_results').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editingId).select('*, okr_targets(objective, key_result, period_year, period_quarter), employees(emp_code, first_name, last_name)').single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => prev.map(d => d.id === editingId ? updated as unknown as OkrResult : d))
    } else {
      const { data: created, error: err } = await supabase.from('okr_results').insert(payload).select('*, okr_targets(objective, key_result, period_year, period_quarter), employees(emp_code, first_name, last_name)').single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => [created as unknown as OkrResult, ...prev])
    }
    setSaving(false); setShowModal(false)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await supabase.from('okr_results').delete().eq('id', deleteTarget.id)
    setData(prev => prev.filter(d => d.id !== deleteTarget.id))
    setShowDeleteModal(false)
  }

  return (
    <div className="space-y-4">
      <div className="card flex justify-end">
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> เพิ่มผล OKR</button>
      </div>
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="table-th">พนักงาน</th>
                <th className="table-th">Objective</th>
                <th className="table-th">Key Result</th>
                <th className="table-th">ปี / Q</th>
                <th className="table-th text-right">ผลจริง</th>
                <th className="table-th text-right">คะแนน</th>
                <th className="table-th text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.length === 0 ? (
                <tr><td colSpan={7} className="py-16 text-center">
                  <BarChart2 className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                  <p className="text-sm text-gray-400">ไม่พบผล OKR</p>
                </td></tr>
              ) : data.map(item => (
                <tr key={item.id} className="hover:bg-gray-50/50">
                  <td className="table-td"><span className="text-blue-700 font-mono text-xs">{item.employees?.emp_code}</span> {item.employees?.first_name} {item.employees?.last_name}</td>
                  <td className="table-td max-w-[180px]"><p className="truncate">{item.okr_targets?.objective}</p></td>
                  <td className="table-td max-w-[180px]"><p className="truncate text-gray-500">{item.okr_targets?.key_result}</p></td>
                  <td className="table-td">{item.okr_targets?.period_year} / Q{item.okr_targets?.period_quarter}</td>
                  <td className="table-td text-right font-semibold">{item.actual_value ?? '-'}</td>
                  <td className="table-td text-right">
                    <span className={`font-bold ${(item.score ?? 0) >= 80 ? 'text-green-600' : (item.score ?? 0) >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>{item.score ?? '-'}</span>
                  </td>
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
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-base font-semibold">{editingId ? 'แก้ไขผล OKR' : 'เพิ่มผล OKR'}</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label-field">พนักงาน</label>
                <select className="input-field" value={form.employee_id} onChange={e => setForm(f => ({ ...f, employee_id: e.target.value }))}>
                  <option value="">-- เลือกพนักงาน --</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.emp_code} - {e.first_name} {e.last_name}</option>)}
                </select>
              </div>
              <div>
                <label className="label-field">OKR Target</label>
                <select className="input-field" value={form.okr_target_id} onChange={e => setForm(f => ({ ...f, okr_target_id: e.target.value }))}>
                  <option value="">-- เลือก OKR --</option>
                  {okrTargets.filter(k => !form.employee_id || k.employee_id === form.employee_id).map(k => (
                    <option key={k.id} value={k.id}>{k.objective.substring(0, 50)} ({k.period_year}/Q{k.period_quarter})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-field">ผลจริง</label>
                  <input type="number" className="input-field" value={form.actual_value} onChange={e => setForm(f => ({ ...f, actual_value: e.target.value }))} />
                </div>
                <div>
                  <label className="label-field">คะแนน (0-100)</label>
                  <input type="number" className="input-field" value={form.score} onChange={e => setForm(f => ({ ...f, score: e.target.value }))} min={0} max={100} />
                </div>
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
