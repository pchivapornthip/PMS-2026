'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Pencil, Trash2, X, Star } from 'lucide-react'

interface BehaviorTarget { id: string; behavior_name: string; description: string|null; weight: number; period_year: number; is_active: boolean }

const emptyForm = { behavior_name: '', description: '', weight: '', period_year: new Date().getFullYear(), is_active: true }

export default function BehaviorClient({ initialData }: { initialData: BehaviorTarget[] }) {
  const supabase = createClient()
  const [data, setData] = useState<BehaviorTarget[]>(initialData)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<BehaviorTarget | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setError(''); setShowModal(true) }
  const openEdit = (item: BehaviorTarget) => {
    setForm({ behavior_name: item.behavior_name, description: item.description ?? '', weight: item.weight.toString(), period_year: item.period_year, is_active: item.is_active })
    setEditingId(item.id); setError(''); setShowModal(true)
  }

  const handleSave = async () => {
    setError('')
    if (!form.behavior_name || !form.weight) { setError('กรุณากรอกชื่อพฤติกรรมและน้ำหนัก'); return }
    setSaving(true)
    const payload = { behavior_name: form.behavior_name, description: form.description || null, weight: Number(form.weight), period_year: form.period_year, is_active: form.is_active }
    if (editingId) {
      const { data: updated, error: err } = await supabase.from('behavior_targets').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editingId).select().single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => prev.map(d => d.id === editingId ? updated : d))
    } else {
      const { data: created, error: err } = await supabase.from('behavior_targets').insert(payload).select().single()
      if (err) { setError(err.message); setSaving(false); return }
      setData(prev => [created, ...prev])
    }
    setSaving(false); setShowModal(false)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await supabase.from('behavior_targets').delete().eq('id', deleteTarget.id)
    setData(prev => prev.filter(d => d.id !== deleteTarget.id))
    setShowDeleteModal(false)
  }

  return (
    <div className="space-y-4">
      <div className="card flex justify-end">
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> เพิ่มพฤติกรรม</button>
      </div>
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="table-th">ชื่อพฤติกรรม</th>
                <th className="table-th">คำอธิบาย</th>
                <th className="table-th text-right">น้ำหนัก (%)</th>
                <th className="table-th">ปี</th>
                <th className="table-th">สถานะ</th>
                <th className="table-th text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.length === 0 ? (
                <tr><td colSpan={6} className="py-16 text-center">
                  <Star className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                  <p className="text-sm text-gray-400">ไม่พบข้อมูลพฤติกรรม</p>
                </td></tr>
              ) : data.map(item => (
                <tr key={item.id} className="hover:bg-gray-50/50">
                  <td className="table-td font-medium">{item.behavior_name}</td>
                  <td className="table-td text-gray-500 max-w-[250px]"><p className="truncate">{item.description ?? '-'}</p></td>
                  <td className="table-td text-right font-semibold">{item.weight}%</td>
                  <td className="table-td">{item.period_year}</td>
                  <td className="table-td">{item.is_active ? <span className="badge-active">ใช้งาน</span> : <span className="badge-inactive">ไม่ใช้งาน</span>}</td>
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-base font-semibold">{editingId ? 'แก้ไขพฤติกรรม' : 'เพิ่มพฤติกรรม'}</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label-field">ชื่อพฤติกรรม <span className="text-red-500">*</span></label>
                <input className="input-field" value={form.behavior_name} onChange={e => setForm(f => ({ ...f, behavior_name: e.target.value }))} placeholder="เช่น ความรับผิดชอบ" />
              </div>
              <div>
                <label className="label-field">คำอธิบาย</label>
                <textarea className="input-field" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-field">น้ำหนัก (%) <span className="text-red-500">*</span></label>
                  <input type="number" className="input-field" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} min={0} max={100} />
                </div>
                <div>
                  <label className="label-field">ปี</label>
                  <select className="input-field" value={form.period_year} onChange={e => setForm(f => ({ ...f, period_year: Number(e.target.value) }))}>
                    {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="is_active_b" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="w-4 h-4 text-blue-600 rounded border-gray-300" />
                <label htmlFor="is_active_b" className="text-sm text-gray-700">ใช้งานอยู่</label>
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
            <h3 className="font-semibold text-gray-900 mb-1">ยืนยันการลบพฤติกรรมนี้?</h3>
            <p className="text-sm text-gray-500">{deleteTarget.behavior_name}</p>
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
