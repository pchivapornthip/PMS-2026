'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Pencil, Trash2, X, Target } from 'lucide-react'

interface Employee { id: string; emp_code: string; first_name: string; last_name: string }

interface KpiTarget {
  id: string
  employee_id: string
  period_year: number
  period_half: 1 | 2
  kpi_name: string
  weight: number
  target_value: number | null
  unit: string | null
  description: string | null
  employees?: { emp_code: string; first_name: string; last_name: string } | null
}

const emptyForm = {
  employee_id: '',
  period_year: new Date().getFullYear(),
  period_half: 1 as 1 | 2,
  kpi_name: '',
  weight: 0,
  target_value: '',
  unit: '',
  description: '',
}

export default function KpiTargetClient({
  initialData,
  employees,
}: {
  initialData: KpiTarget[]
  employees: Employee[]
}) {
  const supabase = createClient()
  const [data, setData] = useState<KpiTarget[]>(initialData)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<KpiTarget | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [filterEmp, setFilterEmp] = useState('')
  const [filterYear, setFilterYear] = useState('')

  const filtered = data.filter(d => {
    const empMatch = !filterEmp || d.employee_id === filterEmp
    const yearMatch = !filterYear || d.period_year === Number(filterYear)
    return empMatch && yearMatch
  })

  const openAdd = () => {
    setForm(emptyForm)
    setEditingId(null)
    setError('')
    setShowModal(true)
  }

  const openEdit = (item: KpiTarget) => {
    setForm({
      employee_id: item.employee_id,
      period_year: item.period_year,
      period_half: item.period_half,
      kpi_name: item.kpi_name,
      weight: item.weight,
      target_value: item.target_value?.toString() ?? '',
      unit: item.unit ?? '',
      description: item.description ?? '',
    })
    setEditingId(item.id)
    setError('')
    setShowModal(true)
  }

  const handleSave = async () => {
    setError('')
    if (!form.employee_id || !form.kpi_name || form.weight <= 0) {
      setError('กรุณากรอกข้อมูลที่จำเป็น')
      return
    }
    setSaving(true)

    const payload = {
      employee_id: form.employee_id,
      period_year: form.period_year,
      period_half: form.period_half,
      kpi_name: form.kpi_name,
      weight: form.weight,
      target_value: form.target_value ? Number(form.target_value) : null,
      unit: form.unit || null,
      description: form.description || null,
    }

    if (editingId) {
      const { data: updated, error: err } = await supabase
        .from('kpi_targets')
        .update({ ...payload, updated_at: new Date().toISOString() })
        .eq('id', editingId)
        .select('*, employees(emp_code, first_name, last_name)')
        .single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => prev.map(d => d.id === editingId ? updated as unknown as KpiTarget : d))
    } else {
      const { data: created, error: err } = await supabase
        .from('kpi_targets')
        .insert(payload)
        .select('*, employees(emp_code, first_name, last_name)')
        .single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => [created as unknown as KpiTarget, ...prev])
    }

    setSaving(false)
    setShowModal(false)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setSaving(true)
    await supabase.from('kpi_targets').delete().eq('id', deleteTarget.id)
    setData(prev => prev.filter(d => d.id !== deleteTarget.id))
    setSaving(false)
    setShowDeleteModal(false)
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-3 flex-wrap">
          <select
            className="input-field w-auto min-w-[180px]"
            value={filterEmp}
            onChange={e => setFilterEmp(e.target.value)}
          >
            <option value="">พนักงานทั้งหมด</option>
            {employees.map(e => (
              <option key={e.id} value={e.id}>{e.emp_code} - {e.first_name} {e.last_name}</option>
            ))}
          </select>
          <select
            className="input-field w-auto"
            value={filterYear}
            onChange={e => setFilterYear(e.target.value)}
          >
            <option value="">ทุกปี</option>
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> เพิ่มเป้าหมาย KPI
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="table-th">พนักงาน</th>
                <th className="table-th">ปี</th>
                <th className="table-th">ครึ่งปี</th>
                <th className="table-th">ชื่อ KPI</th>
                <th className="table-th text-right">น้ำหนัก (%)</th>
                <th className="table-th text-right">เป้าหมาย</th>
                <th className="table-th">หน่วย</th>
                <th className="table-th text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="py-16 text-center">
                  <Target className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                  <p className="text-sm text-gray-400">ไม่พบข้อมูลเป้าหมาย KPI</p>
                </td></tr>
              ) : filtered.map(item => (
                <tr key={item.id} className="hover:bg-gray-50/50">
                  <td className="table-td font-medium">
                    <span className="text-blue-700 font-mono text-xs">{item.employees?.emp_code}</span>
                    <span className="ml-1 text-gray-700">{item.employees?.first_name} {item.employees?.last_name}</span>
                  </td>
                  <td className="table-td">{item.period_year}</td>
                  <td className="table-td">H{item.period_half}</td>
                  <td className="table-td font-medium">{item.kpi_name}</td>
                  <td className="table-td text-right font-semibold">{item.weight}%</td>
                  <td className="table-td text-right">{item.target_value ?? '-'}</td>
                  <td className="table-td text-gray-500">{item.unit ?? '-'}</td>
                  <td className="table-td">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => { setDeleteTarget(item); setShowDeleteModal(true) }} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
          แสดง {filtered.length} จาก {data.length} รายการ
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-base font-semibold">{editingId ? 'แก้ไขเป้าหมาย KPI' : 'เพิ่มเป้าหมาย KPI'}</h2>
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
                  <select className="input-field" value={form.period_half} onChange={e => setForm(f => ({ ...f, period_half: Number(e.target.value) as 1 | 2 }))}>
                    <option value={1}>H1 (มกราคม - มิถุนายน)</option>
                    <option value={2}>H2 (กรกฎาคม - ธันวาคม)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label-field">ชื่อ KPI <span className="text-red-500">*</span></label>
                <input className="input-field" value={form.kpi_name} onChange={e => setForm(f => ({ ...f, kpi_name: e.target.value }))} placeholder="เช่น ยอดขายรวม" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="label-field">น้ำหนัก (%) <span className="text-red-500">*</span></label>
                  <input type="number" className="input-field" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: Number(e.target.value) }))} min={0} max={100} />
                </div>
                <div>
                  <label className="label-field">เป้าหมาย</label>
                  <input type="number" className="input-field" value={form.target_value} onChange={e => setForm(f => ({ ...f, target_value: e.target.value }))} placeholder="0" />
                </div>
                <div>
                  <label className="label-field">หน่วย</label>
                  <input className="input-field" value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} placeholder="บาท / %" />
                </div>
              </div>
              <div>
                <label className="label-field">คำอธิบาย</label>
                <textarea className="input-field" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="รายละเอียดเพิ่มเติม" />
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
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">ยืนยันการลบ</h3>
            <p className="text-sm text-gray-500">ลบ KPI <strong>{deleteTarget.kpi_name}</strong> ?</p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowDeleteModal(false)} className="btn-secondary flex-1">ยกเลิก</button>
              <button onClick={handleDelete} disabled={saving} className="btn-danger flex-1">{saving ? 'กำลังลบ...' : 'ลบ'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
