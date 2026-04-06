import { useEffect, useState, useCallback } from 'react';
import api from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus, UserPlus, UserMinus } from 'lucide-react';
import { format } from 'date-fns';

const EMPTY = { softwareName: '', licenseKey: '', totalUsers: 1, purchaseDate: '', expiryDate: '', status: 'ACTIVE' };

export default function Licenses() {
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [assignModal, setAssignModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [selectedEmp, setSelectedEmp] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [lic, empRes] = await Promise.all([
        api.get('/licenses'),
        api.get('/employees', { params: { status: 'ACTIVE' } }),
      ]);
      setLicenses(lic.data);
      setEmployees(empRes.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/licenses', { ...form, totalUsers: Number(form.totalUsers) });
      toast.success('License created!');
      setModalOpen(false);
      setForm(EMPTY);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setSaving(false); }
  };

  const handleAssign = async () => {
    if (!selectedEmp) return;
    try {
      await api.post(`/licenses/${assignModal.id}/assign`, { employeeId: selectedEmp });
      toast.success('License assigned!');
      setAssignModal(null);
      setSelectedEmp('');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Assignment failed');
    }
  };

  const handleRevoke = async (licId, empId) => {
    try {
      await api.delete(`/licenses/${licId}/assign/${empId}`);
      toast.success('License revoked');
      fetchAll();
    } catch { toast.error('Revoke failed'); }
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Software Licenses</h1>
          <p className="text-sm text-gray-500">{licenses.length} licenses</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add License
        </button>
      </div>

      <div className="grid gap-4">
        {loading ? (
          [...Array(3)].map((_, i) => <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse" />)
        ) : licenses.length === 0 ? (
          <div className="card text-center text-gray-400 py-12">No licenses yet</div>
        ) : licenses.map(lic => {
          const used = lic.assignments?.length || 0;
          const pct = Math.min((used / lic.totalUsers) * 100, 100);
          return (
            <div key={lic.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="font-semibold text-gray-900">{lic.softwareName}</h3>
                    <StatusBadge status={lic.status} />
                    <span className="font-mono text-xs text-gray-400">{lic.licenseId}</span>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500 mb-3">
                    {lic.purchaseDate && <span>Purchased: {format(new Date(lic.purchaseDate), 'dd MMM yyyy')}</span>}
                    {lic.expiryDate && <span>Expires: {format(new Date(lic.expiryDate), 'dd MMM yyyy')}</span>}
                    {lic.licenseKey && <span>Key: <span className="font-mono">{lic.licenseKey}</span></span>}
                  </div>
                  {/* Usage bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Users: {used} / {lic.totalUsers}</span>
                      <span>{Math.round(pct)}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all ${pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-orange-400' : 'bg-green-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  {/* Assigned users */}
                  {lic.assignments?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {lic.assignments.map(a => (
                        <div key={a.employeeId} className="flex items-center gap-1 bg-gray-100 rounded-full px-2 py-1 text-xs text-gray-700">
                          {a.employee?.name}
                          <button onClick={() => handleRevoke(lic.id, a.employeeId)} className="text-gray-400 hover:text-red-500 ml-1">
                            <UserMinus className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => { setAssignModal(lic); setSelectedEmp(''); }}
                  className="btn-secondary flex items-center gap-2 text-sm flex-shrink-0"
                  disabled={used >= lic.totalUsers}
                >
                  <UserPlus className="w-4 h-4" /> Assign
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create License Modal */}
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setForm(EMPTY); }} title="Add Software License">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Software Name *</label>
            <input className="input" required value={form.softwareName} onChange={e => setForm(f => ({ ...f, softwareName: e.target.value }))} placeholder="e.g. Microsoft Office 365" />
          </div>
          <div>
            <label className="label">License Key</label>
            <input className="input font-mono" value={form.licenseKey} onChange={e => setForm(f => ({ ...f, licenseKey: e.target.value }))} placeholder="XXXX-XXXX-XXXX-XXXX" />
          </div>
          <div>
            <label className="label">Number of Users *</label>
            <input type="number" min="1" className="input" required value={form.totalUsers} onChange={e => setForm(f => ({ ...f, totalUsers: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Purchase Date</label>
              <input type="date" className="input" value={form.purchaseDate} onChange={e => setForm(f => ({ ...f, purchaseDate: e.target.value }))} />
            </div>
            <div>
              <label className="label">Expiry Date</label>
              <input type="date" className="input" value={form.expiryDate} onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => { setModalOpen(false); setForm(EMPTY); }}>Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : 'Add License'}</button>
          </div>
        </form>
      </Modal>

      {/* Assign Employee Modal */}
      <Modal open={!!assignModal} onClose={() => setAssignModal(null)} title={`Assign License — ${assignModal?.softwareName}`} size="sm">
        <div className="space-y-4">
          <div>
            <label className="label">Select Employee</label>
            <select className="input" value={selectedEmp} onChange={e => setSelectedEmp(e.target.value)}>
              <option value="">Choose employee...</option>
              {employees
                .filter(e => !assignModal?.assignments?.find(a => a.employeeId === e.id))
                .map(e => <option key={e.id} value={e.id}>{e.name} ({e.department})</option>)}
            </select>
          </div>
          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => setAssignModal(null)}>Cancel</button>
            <button className="btn-primary flex-1" onClick={handleAssign} disabled={!selectedEmp}>Assign</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
