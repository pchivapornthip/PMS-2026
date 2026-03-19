'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Pencil, Trash2, X, Award, CheckCircle, Clock, XCircle } from 'lucide-react'

interface Employee { id: string; emp_code: string; first_name: string; last_name: string }
interface PeSummary {
  id: string; employee_id: string; period_year: number; period_half: 1|2
  kpi_score: number|null; okr_score: number|null; behavior_score: number|null; total_score: number|null
  grade: string|null; status: 'draft'|'submitted'|'approved'|'rejected'
  submitted_at: string|null; approved_at: string|null
  employees?: { emp_code: string; first_name: string; last_name: string } | null
}

const STATUS_LABELS: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  draft: { label: 'ร่าง', color: 'bg-gray-100 text-gray-700', icon: Clock },
  submitted: { label: 'รออนุมัติ', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  approved: { label: 'อนุมัติแล้ว', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  rejected: { label: 'ปฏิเสธ', color: 'bg-red-100 text-red-700', icon: XCircle },
}

const emptyForm = { employee_id: '', period_year: new Date().getFullYear(), period_half: 1 as 1|2, kpi_score: '', okr_score: '', behavior_score: '', grade: '', status: 'draft' as const }

function calcTotal(kpi: string, okr: string, beh: string) {
  const k = Number(kpi) || 0
  const o = Number(okr) || 0
  const b = Number(beh) || 0
  if (k === 0 && o === 0 && b === 0) return null
  return Math.round(((k * 0.5 + o * 0.3 + b * 0.2) * 10)) / 10
}

function calcGrade(total: number|null) {
  if (total === null) return ''
  if (total >= 90) return 'A'
  if (total >= 80) return 'B+'
  if (total >= 70) return 'B'
  if (total >= 60) return 'C'
  if (total >= 50) return 'D'
  return 'F'
}

export default function PeSummaryClient({ initialData, employees }: { initialData: PeSummary[]; employees: Employee[] }) {
  const supabase = createClient()
  const [data, setData] = useState<PeSummary[]>(initialData)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<PeSummary | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  const total = calcTotal(form.kpi_score, form.okr_score, form.behavior_score)
  const autoGrade = calcGrade(total)

  const filtered = data.filter(d => !filterStatus || d.status === filterStatus)

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setError(''); setShowModal(true) }
  const openEdit = (item: PeSummary) => {
    setForm({ employee_id: item.employee_id, period_year: item.period_year, period_half: item.period_half, kpi_score: item.kpi_score?.toString() ?? '', okr_score: item.okr_score?.toString() ?? '', behavior_score: item.behavior_score?.toString() ?? '', grade: item.grade ?? '', status: item.status })
    setEditingId(item.id); setError(''); setShowModal(true)
  }

  const handleSave = async () => {
    setError('')
    if (!form.employee_id) { setError('กรุณาเลือกพนักงาน'); return }
    setSaving(true)
    const t = calcTotal(form.kpi_score, form.okr_score, form.behavior_score)
    const payload = {
      employee_id: form.employee_id, period_year: form.period_year, period_half: form.period_half,
      kpi_score: form.kpi_score ? Number(form.kpi_score) : null,
      okr_score: form.okr_score ? Number(form.okr_score) : null,
      behavior_score: form.behavior_score ? Number(form.behavior_score) : null,
      total_score: t, grade: form.grade || autoGrade || null, status: form.status,
    }
    if (editingId) {
      const { data: updated, error: err } = await supabase.from('pe_summary').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editingId).select('*, employees(emp_code, first_name, last_name)').single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => prev.map(d => d.id === editingId ? updated as unknown as PeSummary : d))
    } else {
      const { data: created, error: err } = await supabase.from('pe_summary').insert(payload).select('*, employees(emp_code, first_name, last_name)').single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => [created as unknown as PeSummary, ...prev])
    }
    setSaving(false); setShowModal(false)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await supabase.from('pe_summary').delete().eq('id', deleteTarget.id)
    setData(prev => prev.filter(d => d.id !== deleteTarget.id))
    setShowDeleteModal(false)
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap gap-3 items-center justify-between">
        <select className="input-field w-auto min-w-[160px]" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">สถานะทั้งหมด</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> สร้างสรุปผล PE</button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="table-th">พนักงาน</th>
                <th className="table-th">ปี</th>
                <th className="table-th">ครึ่งปี</th>
                <th className="table-th text-right">KPI</th>
                <th className="table-th text-right">OKR</th>
                <th className="table-th text-right">พฤติกรรม</th>
                <th className="table-th text-right">รวม</th>
                <th className="table-th text-center">เกรด</th>
                <th className="table-th">สถานะ</th>
                <th className="table-th text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={10} className="py-16 text-center">
                  <Award className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                  <p className="text-sm text-gray-400">ไม่พบสรุปผล PE</p>
                </td></tr>
              ) : filtered.map(item => {
                const st = STATUS_LABELS[item.status]
                const StIcon = st.icon
                return (
                  <tr key={item.id} className="hover:bg-gray-50/50">
                    <td className="table-td"><span className="text-blue-700 font-mono text-xs">{item.employees?.emp_code}</span> {item.employees?.first_name} {item.employees?.last_name}</td>
                    <td className="table-td">{item.period_year}</td>
                    <td className="table-td">H{item.period_half}</td>
                    <td className="table-td text-right">{item.kpi_score ?? '-'}</td>
                    <td className="table-td text-right">{item.okr_score ?? '-'}</td>
                    <td className="table-td text-right">{item.behavior_score ?? '-'}</td>
                    <td className="table-td text-right font-bold">{item.total_score ?? '-'}</td>
                    <td className="table-td text-center">
                      <span className="inline-block px-2 py-0.5 rounded font-bold text-sm text-blue-700 bg-blue-50">{item.grade ?? '-'}</span>
                    </td>
                    <td className="table-td">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${st.color}`}>
                        <StIcon className="w-3 h-3" />{st.label}
                      </span>
                    </td>
                    <td className="table-td">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => { setDeleteTarget(item); setShowDeleteModal(true) }} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">แสดง {filtered.length} จาก {data.length} รายการ</div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-base font-semibold">{editingId ? 'แก้ไขสรุป PE' : 'สร้างสรุปผล PE'}</h2>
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
                  <label className="label-field">ครึ่งปี</label>
                  <select className="input-field" value={form.period_half} onChange={e => setForm(f => ({ ...f, period_half: Number(e.target.value) as 1|2 }))}>
                    <option value={1}>H1</option><option value={2}>H2</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="label-field">คะแนน KPI</label>
                  <input type="number" className="input-field" value={form.kpi_score} onChange={e => setForm(f => ({ ...f, kpi_score: e.target.value }))} min={0} max={100} />
                </div>
                <div>
                  <label className="label-field">คะแนน OKR</label>
                  <input type="number" className="input-field" value={form.okr_score} onChange={e => setForm(f => ({ ...f, okr_score: e.target.value }))} min={0} max={100} />
                </div>
                <div>
                  <label className="label-field">คะแนนพฤติกรรม</label>
                  <input type="number" className="input-field" value={form.behavior_score} onChange={e => setForm(f => ({ ...f, behavior_score: e.target.value }))} min={0} max={100} />
                </div>
              </div>
              {total !== null && (
                <div className="bg-blue-50 rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-blue-600 font-medium">คะแนนรวม (KPI 50% + OKR 30% + พฤติกรรม 20%)</p>
                    <p className="text-2xl font-bold text-blue-700">{total}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-blue-600 font-medium">เกรด</p>
                    <p className="text-2xl font-bold text-blue-700">{autoGrade}</p>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-field">เกรด (ปรับได้)</label>
                  <input className="input-field" value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))} placeholder={autoGrade || 'A/B+/B/C/D/F'} />
                </div>
                <div>
                  <label className="label-field">สถานะ</label>
                  <select className="input-field" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as typeof form.status }))}>
                    {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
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
            <h3 className="font-semibold text-gray-900 mb-1">ยืนยันการลบสรุป PE?</h3>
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
