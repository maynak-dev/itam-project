import { useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { format } from 'date-fns';

const EMPTY = { assetId: '', employeeId: '', expectedReturn: '', conditionGiven: 'GOOD' };

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [asgn, assetRes, empRes] = await Promise.all([
        api.get('/assignments'),
        api.get('/assets', { params: { status: 'AVAILABLE', limit: 200 } }),
        api.get('/employees', { params: { status: 'ACTIVE' } }),
      ]);
      setAssignments(asgn.data);
      setAssets(assetRes.data.assets);
      setEmployees(empRes.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/assignments', { ...form, expectedReturn: form.expectedReturn || undefined });
      toast.success('Asset assigned!');
      setModalOpen(false);
      setForm(EMPTY);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Assignment failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assignments</h1>
          <p className="text-sm text-gray-500">{assignments.length} total assignments</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Assign Asset
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Assignment ID', 'Asset', 'Employee', 'Assigned On', 'Expected Return', 'Condition', 'Acknowledged'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(5)].map((_, i) => <tr key={i}>{[...Array(7)].map((_, j) => <td key={j} className="table-cell"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}</tr>)
              ) : assignments.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400 text-sm">No assignments yet</td></tr>
              ) : assignments.map(a => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="table-cell font-mono text-xs">{a.assignmentId}</td>
                  <td className="table-cell">
                    <div>
                      <p className="font-medium text-sm">{a.asset?.assetType}</p>
                      <p className="text-xs text-gray-400 font-mono">{a.asset?.assetId}</p>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div>
                      <p className="font-medium text-sm">{a.employee?.name}</p>
                      <p className="text-xs text-gray-400">{a.employee?.department}</p>
                    </div>
                  </td>
                  <td className="table-cell text-xs text-gray-500">{format(new Date(a.assignmentDate), 'dd MMM yyyy')}</td>
                  <td className="table-cell text-xs text-gray-500">{a.expectedReturn ? format(new Date(a.expectedReturn), 'dd MMM yyyy') : '—'}</td>
                  <td className="table-cell">{a.conditionGiven}</td>
                  <td className="table-cell"><StatusBadge status={a.acknowledged ? 'APPROVED' : 'PENDING'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setForm(EMPTY); }} title="Assign Asset">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Asset (Available) *</label>
            <select className="input" required value={form.assetId} onChange={e => setForm(f => ({ ...f, assetId: e.target.value }))}>
              <option value="">Select asset</option>
              {assets.map(a => <option key={a.id} value={a.id}>{a.assetType} — {a.brand || ''} ({a.assetId})</option>)}
            </select>
          </div>
          <div>
            <label className="label">Employee *</label>
            <select className="input" required value={form.employeeId} onChange={e => setForm(f => ({ ...f, employeeId: e.target.value }))}>
              <option value="">Select employee</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.employeeId})</option>)}
            </select>
          </div>
          <div>
            <label className="label">Condition Given</label>
            <select className="input" value={form.conditionGiven} onChange={e => setForm(f => ({ ...f, conditionGiven: e.target.value }))}>
              {['NEW', 'GOOD', 'FAIR', 'POOR'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Expected Return Date</label>
            <input type="date" className="input" value={form.expectedReturn} onChange={e => setForm(f => ({ ...f, expectedReturn: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => { setModalOpen(false); setForm(EMPTY); }}>Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Assigning...' : 'Assign Asset'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
