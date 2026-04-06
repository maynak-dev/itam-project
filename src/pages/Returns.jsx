import { useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { format } from 'date-fns';

const EMPTY = { assetId: '', employeeId: '', conditionReturn: 'GOOD', remarks: '', actionTaken: 'REASSIGN' };

export default function Returns() {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ret, assetRes, empRes] = await Promise.all([
        api.get('/returns'),
        api.get('/assets', { params: { status: 'IN_USE', limit: 200 } }),
        api.get('/employees', { params: { status: 'ACTIVE' } }),
      ]);
      setReturns(ret.data);
      setAssets(assetRes.data.assets);
      setEmployees(empRes.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/returns', form);
      toast.success('Return recorded!');
      setModalOpen(false);
      setForm(EMPTY);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to record return');
    } finally { setSaving(false); }
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Asset Returns</h1>
          <p className="text-sm text-gray-500">{returns.length} total returns</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Record Return
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Return ID', 'Asset', 'Returned By', 'Return Date', 'Condition', 'Remarks', 'Action Taken'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(4)].map((_, i) => <tr key={i}>{[...Array(7)].map((_, j) => <td key={j} className="table-cell"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}</tr>)
              ) : returns.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400 text-sm">No returns recorded</td></tr>
              ) : returns.map(r => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="table-cell font-mono text-xs">{r.returnId}</td>
                  <td className="table-cell">
                    <p className="font-medium text-sm">{r.asset?.assetType}</p>
                    <p className="text-xs text-gray-400 font-mono">{r.asset?.assetId}</p>
                  </td>
                  <td className="table-cell">{r.employee?.name}</td>
                  <td className="table-cell text-xs text-gray-500">{format(new Date(r.returnDate), 'dd MMM yyyy')}</td>
                  <td className="table-cell">{r.conditionReturn}</td>
                  <td className="table-cell text-gray-500 max-w-[150px] truncate">{r.remarks || '—'}</td>
                  <td className="table-cell">
                    <span className={`badge ${r.actionTaken === 'RETIRE' ? 'bg-gray-100 text-gray-600' : r.actionTaken === 'REPAIR' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                      {r.actionTaken || '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setForm(EMPTY); }} title="Record Asset Return">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Asset (In Use) *</label>
            <select className="input" required value={form.assetId} onChange={e => setForm(f => ({ ...f, assetId: e.target.value }))}>
              <option value="">Select asset</option>
              {assets.map(a => <option key={a.id} value={a.id}>{a.assetType} — {a.brand || ''} ({a.assetId})</option>)}
            </select>
          </div>
          <div>
            <label className="label">Returned By *</label>
            <select className="input" required value={form.employeeId} onChange={e => setForm(f => ({ ...f, employeeId: e.target.value }))}>
              <option value="">Select employee</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.employeeId})</option>)}
            </select>
          </div>
          <div>
            <label className="label">Condition on Return *</label>
            <select className="input" required value={form.conditionReturn} onChange={e => setForm(f => ({ ...f, conditionReturn: e.target.value }))}>
              {['NEW', 'GOOD', 'FAIR', 'POOR'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Action Taken *</label>
            <select className="input" required value={form.actionTaken} onChange={e => setForm(f => ({ ...f, actionTaken: e.target.value }))}>
              <option value="REASSIGN">Reassign (Available)</option>
              <option value="REPAIR">Send for Repair</option>
              <option value="RETIRE">Retire Asset</option>
            </select>
          </div>
          <div>
            <label className="label">Remarks</label>
            <textarea className="input" rows={2} value={form.remarks} onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} placeholder="Optional notes..." />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => { setModalOpen(false); setForm(EMPTY); }}>Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : 'Record Return'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
