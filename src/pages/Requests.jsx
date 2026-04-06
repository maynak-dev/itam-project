import { useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

const ASSET_TYPES = ['Laptop', 'Desktop', 'Printer', 'Mobile', 'Tablet', 'Server', 'Monitor', 'Keyboard', 'Mouse', 'UPS', 'Switch', 'Router', 'Software', 'Other'];

const EMPTY = { assetType: '', justification: '', requiredDate: '', employeeId: '' };

export default function Requests() {
  const { user } = useAuth();
  const isManager = ['ADMIN', 'MANAGER'].includes(user?.role);
  const isIT = ['ADMIN', 'IT_TEAM'].includes(user?.role);
  const isEmployee = user?.role === 'EMPLOYEE';

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [employees, setEmployees] = useState([]);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/requests', { params: { status: filterStatus } });
      setRequests(res.data);
    } finally { setLoading(false); }
  }, [filterStatus]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  useEffect(() => {
    if (!isEmployee) {
      api.get('/employees').then(r => setEmployees(r.data));
    }
  }, [isEmployee]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        employeeId: isEmployee ? user.employeeId : form.employeeId,
        requiredDate: form.requiredDate || undefined,
      };
      await api.post('/requests', payload);
      toast.success('Request submitted!');
      setModalOpen(false);
      setForm(EMPTY);
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit request');
    } finally { setSaving(false); }
  };

  const handleManagerApproval = async (id, approved) => {
    try {
      await api.patch(`/requests/${id}/manager-approval`, { approved });
      toast.success(approved ? 'Approved by Manager' : 'Rejected by Manager');
      fetchRequests();
    } catch { toast.error('Action failed'); }
  };

  const handleITApproval = async (id, approved) => {
    try {
      await api.patch(`/requests/${id}/it-approval`, { approved });
      toast.success(approved ? 'Approved by IT' : 'Rejected by IT');
      fetchRequests();
    } catch { toast.error('Action failed'); }
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Asset Requests</h1>
          <p className="text-sm text-gray-500">{requests.length} requests</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Request
        </button>
      </div>

      <div className="flex gap-3">
        <select className="input w-auto" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Request ID', 'Employee', 'Asset Type', 'Date', 'Required By', 'Justification', 'Status', 'Actions'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(4)].map((_, i) => <tr key={i}>{[...Array(8)].map((_, j) => <td key={j} className="table-cell"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}</tr>)
              ) : requests.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-gray-400 text-sm">No requests found</td></tr>
              ) : requests.map(req => (
                <tr key={req.id} className="hover:bg-gray-50">
                  <td className="table-cell font-mono text-xs">{req.requestId}</td>
                  <td className="table-cell">{req.employee?.name || '—'}</td>
                  <td className="table-cell font-medium">{req.assetType}</td>
                  <td className="table-cell text-xs text-gray-500">{format(new Date(req.requestDate), 'dd MMM yy')}</td>
                  <td className="table-cell text-xs text-gray-500">{req.requiredDate ? format(new Date(req.requiredDate), 'dd MMM yy') : '—'}</td>
                  <td className="table-cell max-w-[180px] truncate text-gray-500">{req.justification || '—'}</td>
                  <td className="table-cell">
                    <div className="flex flex-col gap-1">
                      <StatusBadge status={req.status} />
                      <div className="flex gap-1 flex-wrap">
                        {req.managerApproval && <span className="text-[10px] text-green-600 font-medium">Mgr ✓</span>}
                        {req.itApproval && <span className="text-[10px] text-blue-600 font-medium">IT ✓</span>}
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    {req.status === 'PENDING' && (
                      <div className="flex flex-col gap-1">
                        {isManager && !req.managerApproval && (
                          <div className="flex gap-1">
                            <button onClick={() => handleManagerApproval(req.id, true)} className="text-green-600 hover:text-green-800" title="Manager Approve">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleManagerApproval(req.id, false)} className="text-red-500 hover:text-red-700" title="Manager Reject">
                              <XCircle className="w-4 h-4" />
                            </button>
                            <span className="text-[10px] text-gray-400">Mgr</span>
                          </div>
                        )}
                        {isIT && req.managerApproval && !req.itApproval && (
                          <div className="flex gap-1">
                            <button onClick={() => handleITApproval(req.id, true)} className="text-green-600 hover:text-green-800" title="IT Approve">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleITApproval(req.id, false)} className="text-red-500 hover:text-red-700" title="IT Reject">
                              <XCircle className="w-4 h-4" />
                            </button>
                            <span className="text-[10px] text-gray-400">IT</span>
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setForm(EMPTY); }} title="New Asset Request">
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isEmployee && (
            <div>
              <label className="label">Employee *</label>
              <select className="input" required value={form.employeeId} onChange={e => setForm(f => ({ ...f, employeeId: e.target.value }))}>
                <option value="">Select employee</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.employeeId})</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="label">Asset Type *</label>
            <select className="input" required value={form.assetType} onChange={e => setForm(f => ({ ...f, assetType: e.target.value }))}>
              <option value="">Select type</option>
              {ASSET_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Justification</label>
            <textarea className="input" rows={3} value={form.justification} onChange={e => setForm(f => ({ ...f, justification: e.target.value }))} placeholder="Business reason for request..." />
          </div>
          <div>
            <label className="label">Required By Date</label>
            <input type="date" className="input" value={form.requiredDate} onChange={e => setForm(f => ({ ...f, requiredDate: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => { setModalOpen(false); setForm(EMPTY); }}>Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Submitting...' : 'Submit Request'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
