'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Employee } from '@/lib/types'
import { Plus, Search, Pencil, Trash2, X, Users } from 'lucide-react'

const DEPARTMENTS = [
  'ฝ่ายขาย',
  'ฝ่ายการตลาด',
  'ฝ่ายเทคโนโลยีสารสนเทศ',
  'ฝ่ายบัญชีและการเงิน',
  'ฝ่ายทรัพยากรบุคคล',
  'ฝ่ายปฏิบัติการ',
  'ฝ่ายจัดซื้อ',
  'ฝ่ายผลิต',
  'ฝ่ายประกันคุณภาพ',
  'ฝ่ายบริหาร',
]

const ROLES: { value: string; label: string }[] = [
  { value: 'employee', label: 'พนักงาน' },
  { value: 'manager', label: 'ผู้จัดการ' },
  { value: 'hr', label: 'ฝ่ายบุคคล' },
  { value: 'admin', label: 'ผู้ดูแลระบบ' },
]

const emptyForm = {
  emp_code: '',
  first_name: '',
  last_name: '',
  email: '',
  department: '',
  position: '',
  role: 'employee' as const,
  is_active: true,
}

interface Props {
  initialEmployees: Employee[]
}

export default function EmployeeClient({ initialEmployees }: Props) {
  const supabase = createClient()
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const filtered = employees.filter(e =>
    e.emp_code.toLowerCase().includes(search.toLowerCase()) ||
    e.first_name.toLowerCase().includes(search.toLowerCase()) ||
    e.last_name.toLowerCase().includes(search.toLowerCase()) ||
    (e.department ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => {
    setForm(emptyForm)
    setEditingId(null)
    setError('')
    setShowModal(true)
  }

  const openEdit = (emp: Employee) => {
    setForm({
      emp_code: emp.emp_code,
      first_name: emp.first_name,
      last_name: emp.last_name,
      email: emp.email,
      department: emp.department ?? '',
      position: emp.position ?? '',
      role: emp.role,
      is_active: emp.is_active,
    })
    setEditingId(emp.id)
    setError('')
    setShowModal(true)
  }

  const handleSave = async () => {
    setError('')
    if (!form.emp_code || !form.first_name || !form.last_name || !form.email) {
      setError('กรุณากรอกข้อมูลที่จำเป็น')
      return
    }
    setSaving(true)

    if (editingId) {
      const { data, error: err } = await supabase
        .from('employees')
        .update({
          emp_code: form.emp_code,
          first_name: form.first_name,
          last_name: form.last_name,
          email: form.email,
          department: form.department || null,
          position: form.position || null,
          role: form.role,
          is_active: form.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingId)
        .select()
        .single()

      if (err) { setError(err.message); setSaving(false); return }
      setEmployees(prev => prev.map(e => e.id === editingId ? data : e))
    } else {
      const { data, error: err } = await supabase
        .from('employees')
        .insert({
          emp_code: form.emp_code,
          first_name: form.first_name,
          last_name: form.last_name,
          email: form.email,
          department: form.department || null,
          position: form.position || null,
          role: form.role,
          is_active: form.is_active,
        })
        .select()
        .single()

      if (err) { setError(err.message); setSaving(false); return }
      setEmployees(prev => [data, ...prev])
    }

    setSaving(false)
    setShowModal(false)
  }

  const confirmDelete = (emp: Employee) => {
    setDeleteTarget(emp)
    setShowDeleteModal(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setSaving(true)
    const { error: err } = await supabase.from('employees').delete().eq('id', deleteTarget.id)
    if (!err) {
      setEmployees(prev => prev.filter(e => e.id !== deleteTarget.id))
    }
    setSaving(false)
    setShowDeleteModal(false)
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="card flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="ค้นหาพนักงาน..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          เพิ่มพนักงาน
        </button>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="table-th">รหัสพนักงาน</th>
                <th className="table-th">ชื่อ - นามสกุล</th>
                <th className="table-th">อีเมล</th>
                <th className="table-th">ฝ่าย/แผนก</th>
                <th className="table-th">ตำแหน่ง</th>
                <th className="table-th">บทบาท</th>
                <th className="table-th">สถานะ</th>
                <th className="table-th text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <Users className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm text-gray-400">ไม่พบข้อมูลพนักงาน</p>
                  </td>
                </tr>
              ) : filtered.map(emp => (
                <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="table-td font-mono font-semibold text-blue-700">{emp.emp_code}</td>
                  <td className="table-td font-medium">{emp.first_name} {emp.last_name}</td>
                  <td className="table-td text-gray-500">{emp.email}</td>
                  <td className="table-td text-gray-500">{emp.department ?? '-'}</td>
                  <td className="table-td text-gray-500">{emp.position ?? '-'}</td>
                  <td className="table-td">
                    <span className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                      {ROLES.find(r => r.value === emp.role)?.label ?? emp.role}
                    </span>
                  </td>
                  <td className="table-td">
                    {emp.is_active
                      ? <span className="badge-active">ใช้งาน</span>
                      : <span className="badge-inactive">ไม่ใช้งาน</span>
                    }
                  </td>
                  <td className="table-td">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => openEdit(emp)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="แก้ไข"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => confirmDelete(emp)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="ลบ"
                      >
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
          แสดง {filtered.length} จาก {employees.length} รายการ
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900">
                {editingId ? 'แก้ไขข้อมูลพนักงาน' : 'เพิ่มพนักงานใหม่'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-field">รหัสพนักงาน <span className="text-red-500">*</span></label>
                  <input
                    className="input-field"
                    value={form.emp_code}
                    onChange={e => setForm(f => ({ ...f, emp_code: e.target.value }))}
                    placeholder="EMP001"
                  />
                </div>
                <div>
                  <label className="label-field">บทบาท</label>
                  <select
                    className="input-field"
                    value={form.role}
                    onChange={e => setForm(f => ({ ...f, role: e.target.value as typeof form.role }))}
                  >
                    {ROLES.map(r => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-field">ชื่อ <span className="text-red-500">*</span></label>
                  <input
                    className="input-field"
                    value={form.first_name}
                    onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))}
                    placeholder="ชื่อจริง"
                  />
                </div>
                <div>
                  <label className="label-field">นามสกุล <span className="text-red-500">*</span></label>
                  <input
                    className="input-field"
                    value={form.last_name}
                    onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))}
                    placeholder="นามสกุล"
                  />
                </div>
              </div>

              <div>
                <label className="label-field">อีเมล <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  className="input-field"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="example@company.com"
                />
              </div>

              <div>
                <label className="label-field">ฝ่าย/แผนก</label>
                <select
                  className="input-field"
                  value={form.department}
                  onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                >
                  <option value="">-- เลือกฝ่าย/แผนก --</option>
                  {DEPARTMENTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-field">ตำแหน่ง</label>
                <input
                  className="input-field"
                  value={form.position}
                  onChange={e => setForm(f => ({ ...f, position: e.target.value }))}
                  placeholder="ตำแหน่งงาน"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={form.is_active}
                  onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <label htmlFor="is_active" className="text-sm text-gray-700">ใช้งานอยู่</label>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2.5 text-sm text-red-700">{error}</div>
              )}
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
              <button onClick={() => setShowModal(false)} className="btn-secondary">ยกเลิก</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteModal && deleteTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">ยืนยันการลบ</h3>
              <p className="text-sm text-gray-500">
                คุณต้องการลบพนักงาน <strong>{deleteTarget.first_name} {deleteTarget.last_name}</strong> ({deleteTarget.emp_code}) ใช่หรือไม่?
              </p>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteTarget(null) }}
                className="btn-secondary flex-1"
              >
                ยกเลิก
              </button>
              <button onClick={handleDelete} disabled={saving} className="btn-danger flex-1">
                {saving ? 'กำลังลบ...' : 'ลบ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
