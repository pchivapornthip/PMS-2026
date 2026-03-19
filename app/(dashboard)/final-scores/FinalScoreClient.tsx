'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Pencil, Trash2, X, ScrollText } from 'lucide-react'

interface Employee { id: string; emp_code: string; first_name: string; last_name: string }
interface FinalScore {
  id: string; employee_id: string; period_year: number
  h1_score: number|null; h2_score: number|null; annual_score: number|null
  grade: string|null; bonus_multiplier: number|null; remarks: string|null
  employees?: { emp_code: string; first_name: string; last_name: string; department?: string } | null
}

const emptyForm = { employee_id: '', period_year: new Date().getFullYear(), h1_score: '', h2_score: '', grade: '', bonus_multiplier: '', remarks: '' }

function calcAnnual(h1: string, h2: string) {
  const a = Number(h1) || 0; const b = Number(h2) || 0
  if (a === 0 && b === 0) return null
  return Math.round(((a + b) / 2) * 10) / 10
}

export default function FinalScoreClient({ initialData, employees }: { initialData: FinalScore[]; employees: Employee[] }) {
  const supabase = createClient()
  const [data, setData] = useState<FinalScore[]>(initialData)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<FinalScore | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const annual = calcAnnual(form.h1_score, form.h2_score)

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setError(''); setShowModal(true) }
  const openEdit = (item: FinalScore) => {
    setForm({ employee_id: item.employee_id, period_year: item.period_year, h1_score: item.h1_score?.toString() ?? '', h2_score: item.h2_score?.toString() ?? '', grade: item.grade ?? '', bonus_multiplier: item.bonus_multiplier?.toString() ?? '', remarks: item.remarks ?? '' })
    setEditingId(item.id); setError(''); setShowModal(true)
  }

  const handleSave = async () => {
    setError('')
    if (!form.employee_id) { setError('กรุณาเลือกพนักงาน'); return }
    setSaving(true)
    const ann = calcAnnual(form.h1_score, form.h2_score)
    const payload = { employee_id: form.employee_id, period_year: form.period_year, h1_score: form.h1_score ? Number(form.h1_score) : null, h2_score: form.h2_score ? Number(form.h2_score) : null, annual_score: ann, grade: form.grade || null, bonus_multiplier: form.bonus_multiplier ? Number(form.bonus_multiplier) : null, remarks: form.remarks || null }
    if (editingId) {
      const { data: updated, error: err } = await supabase.from('final_scores').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editingId).select('*, employees(emp_code, first_name, last_name, department)').single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => prev.map(d => d.id === editingId ? updated as unknown as FinalScore : d))
    } else {
      const { data: created, error: err } = await supabase.from('final_scores').insert(payload).select('*, employees(emp_code, first_name, last_name, department)').single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => [created as unknown as FinalScore, ...prev])
    }
    setSaving(false); setShowModal(false)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await supabase.from('final_scores').delete().eq('id', deleteTarget.id)
    setData(prev => prev.filter(d => d.id !== deleteTarget.id))
    setShowDeleteModal(false)
  }

  const gradeColor = (grade: string|null) => {
    if (!grade) return 'text-gray-400'
    if (grade === 'A') return 'text-green-700 bg-green-100'
    if (grade.startsWith('B')) return 'text-blue-700 bg-blue-100'
    if (grade === 'C') return 'text-yellow-700 bg-yellow-100'
    return 'text-red-700 bg-red-100'
  }

  return (
    <div className="space-y-4">
      <div className="card flex justify-end">
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> เพิ่มคะแนนสุดท้าย</button>
      </div>
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="table-th">พนักงาน</th>
                <th className="table-th">ปี</th>
                <th className="table-th text-right">H1</th>
                <th className="table-th text-right">H2</th>
                <th className="table-th text-right">รวมประจำปี</th>
                <th className="table-th text-center">เกรด</th>
                <th className="table-th text-right">Bonus (x)</th>
                <th className="table-th">หมายเหตุ</th>
                <th className="table-th text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.length === 0 ? (
                <tr><td colSpan={9} className="py-16 text-center">
                  <ScrollText className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                  <p className="text-sm text-gray-400">ไม่พบคะแนนสุดท้าย</p>
                </td></tr>
              ) : data.map(item => (
                <tr key={item.id} className="hover:bg-gray-50/50">
                  <td className="table-td"><span className="text-blue-700 font-mono text-xs">{item.employees?.emp_code}</span> {item.employees?.first_name} {item.employees?.last_name}</td>
                  <td className="table-td">{item.period_year}</td>
                  <td className="table-td text-right">{item.h1_score ?? '-'}</td>
                  <td className="table-td text-right">{item.h2_score ?? '-'}</td>
                  <td className="table-td text-right font-bold">{item.annual_score ?? '-'}</td>
                  <td className="table-td text-center">
                    {item.grade ? <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${gradeColor(item.grade)}`}>{item.grade}</span> : '-'}
                  </td>
                  <td className="table-td text-right">{item.bonus_multiplier != null ? `${item.bonus_multiplier}x` : '-'}</td>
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
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-base font-semibold">{editingId ? 'แก้ไขคะแนนสุดท้าย' : 'เพิ่มคะแนนสุดท้าย'}</h2>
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
                <label className="label-field">ปี</label>
                <select className="input-field" value={form.period_year} onChange={e => setForm(f => ({ ...f, period_year: Number(e.target.value) }))}>
                  {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-field">คะแนน H1</label>
                  <input type="number" className="input-field" value={form.h1_score} onChange={e => setForm(f => ({ ...f, h1_score: e.target.value }))} min={0} max={100} />
                </div>
                <div>
                  <label className="label-field">คะแนน H2</label>
                  <input type="number" className="input-field" value={form.h2_score} onChange={e => setForm(f => ({ ...f, h2_score: e.target.value }))} min={0} max={100} />
                </div>
              </div>
              {annual !== null && (
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <p className="text-xs text-blue-600">คะแนนรวมประจำปี (เฉลี่ย H1+H2)</p>
                  <p className="text-2xl font-bold text-blue-700">{annual}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-field">เกรด</label>
                  <input className="input-field" value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))} placeholder="A/B+/B/C/D/F" />
                </div>
                <div>
                  <label className="label-field">อัตราโบนัส (x)</label>
                  <input type="number" className="input-field" step="0.1" value={form.bonus_multiplier} onChange={e => setForm(f => ({ ...f, bonus_multiplier: e.target.value }))} placeholder="1.5" />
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
