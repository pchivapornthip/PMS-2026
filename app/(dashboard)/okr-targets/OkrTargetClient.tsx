'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Pencil, Trash2, X, CheckSquare } from 'lucide-react'

interface Employee { id: string; emp_code: string; first_name: string; last_name: string }
interface OkrTarget {
  id: string; employee_id: string; period_year: number; period_quarter: 1|2|3|4
  objective: string; key_result: string; weight: number|null; target_value: number|null; unit: string|null
  employees?: { emp_code: string; first_name: string; last_name: string } | null
}

const emptyForm = { employee_id: '', period_year: new Date().getFullYear(), period_quarter: 1 as 1|2|3|4, objective: '', key_result: '', weight: '', target_value: '', unit: '' }

export default function OkrTargetClient({ initialData, employees }: { initialData: OkrTarget[]; employees: Employee[] }) {
  const supabase = createClient()
  const [data, setData] = useState<OkrTarget[]>(initialData)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<OkrTarget | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setError(''); setShowModal(true) }
  const openEdit = (item: OkrTarget) => {
    setForm({ employee_id: item.employee_id, period_year: item.period_year, period_quarter: item.period_quarter, objective: item.objective, key_result: item.key_result, weight: item.weight?.toString() ?? '', target_value: item.target_value?.toString() ?? '', unit: item.unit ?? '' })
    setEditingId(item.id); setError(''); setShowModal(true)
  }

  const handleSave = async () => {
    setError('')
    if (!form.employee_id || !form.objective || !form.key_result) { setError('กรุณากรอกข้อมูลที่จำเป็น'); return }
    setSaving(true)
    const payload = { employee_id: form.employee_id, period_year: form.period_year, period_quarter: form.period_quarter, objective: form.objective, key_result: form.key_result, weight: form.weight ? Number(form.weight) : null, target_value: form.target_value ? Number(form.target_value) : null, unit: form.unit || null }

    if (editingId) {
      const { data: updated, error: err } = await supabase.from('okr_targets').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editingId).select('*, employees(emp_code, first_name, last_name)').single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => prev.map(d => d.id === editingId ? updated as unknown as OkrTarget : d))
    } else {
      const { data: created, error: err } = await supabase.from('okr_targets').insert(payload).select('*, employees(emp_code, first_name, last_name)').single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => [created as unknown as OkrTarget, ...prev])
    }
    setSaving(false); setShowModal(false)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await supabase.from('okr_targets').delete().eq('id', deleteTarget.id)
    setData(prev => prev.filter(d => d.id !== deleteTarget.id))
    setShowDeleteModal(false)
  }

  return (
    <div className="space-y-4">
      <div className="card flex justify-end">
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> เพิ่มเป้าหมาย OKR</button>
      </div>
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="table-th">พนักงาน</th>
                <th className="table-th">ปี / ไตรมาส</th>
                <th className="table-th">Objective</th>
                <th className="table-th">Key Result</th>
                <th className="table-th text-right">น้ำหนัก</th>
                <th className="table-th text-right">เป้าหมาย</th>
                <th className="table-th text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.length === 0 ? (
                <tr><td colSpan={7} className="py-16 text-center">
                  <CheckSquare className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                  <p className="text-sm text-gray-400">ไม่พบข้อมูลเป้าหมาย OKR</p>
                </td></tr>
              ) : data.map(item => (
                <tr key={item.id} className="hover:bg-gray-50/50">
                  <td className="table-td"><span className="text-blue-700 font-mono text-xs">{item.employees?.emp_code}</span> {item.employees?.first_name} {item.employees?.last_name}</td>
                  <td className="table-td">{item.period_year} / Q{item.period_quarter}</td>
                  <td className="table-td max-w-[200px]"><p className="truncate font-medium">{item.objective}</p></td>
                  <td className="table-td max-w-[200px]"><p className="truncate text-gray-600">{item.key_result}</p></td>
                  <td className="table-td text-right">{item.weight != null ? `${item.weight}%` : '-'}</td>
                  <td className="table-td text-right">{item.target_value != null ? `${item.target_value} ${item.unit ?? ''}` : '-'}</td>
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-base font-semibold">{editingId ? 'แก้ไขเป้าหมาย OKR' : 'เพิ่มเป้าหมาย OKR'}</h2>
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-field">ปี</label>
                  <select className="input-field" value={form.period_year} onChange={e => setForm(f => ({ ...f, period_year: Number(e.target.value) }))}>
                    {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-field">ไตรมาส</label>
                  <select className="input-field" value={form.period_quarter} onChange={e => setForm(f => ({ ...f, period_quarter: Number(e.target.value) as 1|2|3|4 }))}>
                    <option value={1}>Q1 (ม.ค. - มี.ค.)</option>
                    <option value={2}>Q2 (เม.ย. - มิ.ย.)</option>
                    <option value={3}>Q3 (ก.ค. - ก.ย.)</option>
                    <option value={4}>Q4 (ต.ค. - ธ.ค.)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label-field">Objective <span className="text-red-500">*</span></label>
                <textarea className="input-field" rows={2} value={form.objective} onChange={e => setForm(f => ({ ...f, objective: e.target.value }))} placeholder="เป้าหมายหลักที่ต้องการบรรลุ" />
              </div>
              <div>
                <label className="label-field">Key Result <span className="text-red-500">*</span></label>
                <textarea className="input-field" rows={2} value={form.key_result} onChange={e => setForm(f => ({ ...f, key_result: e.target.value }))} placeholder="ผลลัพธ์สำคัญที่วัดได้" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="label-field">น้ำหนัก (%)</label>
                  <input type="number" className="input-field" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} />
                </div>
                <div>
                  <label className="label-field">เป้าหมาย</label>
                  <input type="number" className="input-field" value={form.target_value} onChange={e => setForm(f => ({ ...f, target_value: e.target.value }))} />
                </div>
                <div>
                  <label className="label-field">หน่วย</label>
                  <input className="input-field" value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} />
                </div>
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
            <h3 className="font-semibold text-gray-900 mb-1">ยืนยันการลบ OKR นี้?</h3>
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
