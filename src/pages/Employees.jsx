import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus, Search, Eye } from 'lucide-react';

const EMPTY = {
  employeeId: '', name: '', department: '', designation: '',
  email: '', mobile: '', plant: '', location: '', status: 'ACTIVE'
};

export default function Employees() {
  const { user } = useAuth();
  const canManage = ['ADMIN', 'IT_TEAM'].includes(user?.role);

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/employees', { params: { search, status: filterStatus } });
      setEmployees(res.data);
    } finally { setLoading(false); }
  }, [search, filterStatus]);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/employees', form);
      toast.success('Employee added!');
      setModalOpen(false);
      setForm(EMPTY);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add employee');
    } finally { setSaving(false); }
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
          <p className="text-sm text-gray-500">{employees.length} total employees</p>
        </div>
        {canManage && (
          <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Employee
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input pl-9" placeholder="Search employees..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-auto" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Employee ID', 'Name', 'Department', 'Designation', 'Email', 'Location', 'Status', 'Assets', ''].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(9)].map((_, j) => <td key={j} className="table-cell"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}</tr>
                ))
              ) : employees.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-12 text-gray-400 text-sm">No employees found</td></tr>
              ) : employees.map(emp => (
                <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                  <td className="table-cell font-mono text-xs text-blue-600">{emp.employeeId}</td>
                  <td className="table-cell font-medium">{emp.name}</td>
                  <td className="table-cell text-gray-600">{emp.department}</td>
                  <td className="table-cell text-gray-600">{emp.designation}</td>
                  <td className="table-cell text-gray-500 text-xs">{emp.email}</td>
                  <td className="table-cell text-gray-500">{emp.location || '—'}</td>
                  <td className="table-cell"><StatusBadge status={emp.status} /></td>
                  <td className="table-cell text-gray-600">{emp.assignments?.length || 0}</td>
                  <td className="table-cell">
                    <Link to={`/employees/${emp.id}`} className="text-blue-600 hover:text-blue-800">
                      <Eye className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setForm(EMPTY); }} title="Add Employee" size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {[
              ['Employee ID', 'employeeId', true], ['Full Name', 'name', true],
              ['Department', 'department', true], ['Designation', 'designation', true],
              ['Email', 'email', true], ['Mobile', 'mobile', false],
              ['Plant', 'plant', false], ['Location', 'location', false],
            ].map(([label, field, required]) => (
              <div key={field}>
                <label className="label">{label}{required && ' *'}</label>
                <input className="input" required={required} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} />
              </div>
            ))}
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => { setModalOpen(false); setForm(EMPTY); }}>Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : 'Add Employee'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
