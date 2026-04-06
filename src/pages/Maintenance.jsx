import { useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus, Edit2 } from 'lucide-react';
import { format } from 'date-fns';

const EMPTY = { assetId: '', issueDescription: '', vendorEngineer: '', status: 'OPEN', resolutionDate: '', cost: '' };

export default function Maintenance() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTicket, setEditTicket] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [assets, setAssets] = useState([]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [mnt, assetRes] = await Promise.all([
        api.get('/maintenance', { params: { status: filterStatus } }),
        api.get('/assets', { params: { limit: 300 } }),
      ]);
      setTickets(mnt.data);
      setAssets(assetRes.data.assets);
    } finally { setLoading(false); }
  }, [filterStatus]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openCreate = () => { setEditTicket(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (t) => {
    setEditTicket(t);
    setForm({
      assetId: t.assetId, issueDescription: t.issueDescription,
      vendorEngineer: t.vendorEngineer || '', status: t.status,
      resolutionDate: t.resolutionDate ? t.resolutionDate.slice(0, 10) : '',
      cost: t.cost || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, cost: form.cost ? Number(form.cost) : undefined, resolutionDate: form.resolutionDate || undefined };
      if (editTicket) {
        await api.put(`/maintenance/${editTicket.id}`, payload);
        toast.success('Ticket updated!');
      } else {
        await api.post('/maintenance', payload);
        toast.success('Maintenance ticket created!');
      }
      setModalOpen(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Maintenance</h1>
          <p className="text-sm text-gray-500">{tickets.length} tickets</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Ticket
        </button>
      </div>

      <div className="flex gap-3">
        <select className="input w-auto" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Ticket ID', 'Asset', 'Issue', 'Reported', 'Vendor/Engineer', 'Status', 'Resolution', 'Cost', ''].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(4)].map((_, i) => <tr key={i}>{[...Array(9)].map((_, j) => <td key={j} className="table-cell"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}</tr>)
              ) : tickets.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-12 text-gray-400 text-sm">No maintenance tickets</td></tr>
              ) : tickets.map(t => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="table-cell font-mono text-xs">{t.ticketId}</td>
                  <td className="table-cell">
                    <p className="font-medium text-sm">{t.asset?.assetType}</p>
                    <p className="text-xs text-gray-400 font-mono">{t.asset?.assetId}</p>
                  </td>
                  <td className="table-cell max-w-[180px] truncate">{t.issueDescription}</td>
                  <td className="table-cell text-xs text-gray-500">{format(new Date(t.reportedDate), 'dd MMM yy')}</td>
                  <td className="table-cell text-gray-600">{t.vendorEngineer || '—'}</td>
                  <td className="table-cell"><StatusBadge status={t.status} /></td>
                  <td className="table-cell text-xs text-gray-500">{t.resolutionDate ? format(new Date(t.resolutionDate), 'dd MMM yy') : '—'}</td>
                  <td className="table-cell text-gray-600">{t.cost ? `₹${t.cost}` : '—'}</td>
                  <td className="table-cell">
                    <button onClick={() => openEdit(t)} className="text-blue-600 hover:text-blue-800">
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTicket ? 'Update Ticket' : 'New Maintenance Ticket'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Asset *</label>
            <select className="input" required value={form.assetId} onChange={e => setForm(f => ({ ...f, assetId: e.target.value }))} disabled={!!editTicket}>
              <option value="">Select asset</option>
              {assets.map(a => <option key={a.id} value={a.id}>{a.assetType} — {a.assetId}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Issue Description *</label>
            <textarea className="input" rows={3} required value={form.issueDescription} onChange={e => setForm(f => ({ ...f, issueDescription: e.target.value }))} placeholder="Describe the problem..." />
          </div>
          <div>
            <label className="label">Vendor / Engineer</label>
            <input className="input" value={form.vendorEngineer} onChange={e => setForm(f => ({ ...f, vendorEngineer: e.target.value }))} placeholder="Name of repair person / vendor" />
          </div>
          {editTicket && (
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Resolution Date</label>
              <input type="date" className="input" value={form.resolutionDate} onChange={e => setForm(f => ({ ...f, resolutionDate: e.target.value }))} />
            </div>
            <div>
              <label className="label">Repair Cost (₹)</label>
              <input type="number" className="input" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : editTicket ? 'Update Ticket' : 'Create Ticket'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
