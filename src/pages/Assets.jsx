import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { Plus, Search, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { format } from 'date-fns';

const ASSET_TYPES = ['Laptop', 'Desktop', 'Printer', 'Mobile', 'Tablet', 'Server', 'Monitor', 'Keyboard', 'Mouse', 'UPS', 'Switch', 'Router', 'Software', 'Other'];
const STATUSES = ['AVAILABLE', 'IN_USE', 'REPAIR', 'RETIRED'];
const CATEGORIES = ['HARDWARE', 'SOFTWARE'];

const EMPTY = {
  assetType: '', category: 'HARDWARE', brand: '', model: '', serialNumber: '',
  assetTag: '', purchaseDate: '', vendorName: '', invoiceNumber: '', cost: '',
  warrantyExpiry: '', status: 'AVAILABLE', location: '', department: '',
};

export default function Assets() {
  const { user } = useAuth();
  const canManage = ['ADMIN', 'IT_TEAM'].includes(user?.role);

  const [assets, setAssets] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const limit = 15;

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/assets', { params: { search, status: filterStatus, category: filterCategory, page, limit } });
      setAssets(res.data.assets);
      setTotal(res.data.total);
    } finally { setLoading(false); }
  }, [search, filterStatus, filterCategory, page]);

  useEffect(() => { fetchAssets(); }, [fetchAssets]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/assets', { ...form, cost: form.cost ? Number(form.cost) : undefined });
      toast.success('Asset created!');
      setModalOpen(false);
      setForm(EMPTY);
      fetchAssets();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create asset');
    } finally { setSaving(false); }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assets</h1>
          <p className="text-sm text-gray-500">{total} total assets</p>
        </div>
        {canManage && (
          <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Asset
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search assets..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className="input w-auto" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select className="input w-auto" value={filterCategory} onChange={e => { setFilterCategory(e.target.value); setPage(1); }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Asset ID', 'Type', 'Brand/Model', 'Serial No.', 'Category', 'Status', 'Location', 'Warranty', ''].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(9)].map((_, j) => (
                      <td key={j} className="table-cell"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : assets.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-12 text-gray-400 text-sm">No assets found</td></tr>
              ) : assets.map(asset => (
                <tr key={asset.id} className="hover:bg-gray-50 transition-colors">
                  <td className="table-cell font-mono text-xs text-blue-600">{asset.assetId}</td>
                  <td className="table-cell font-medium">{asset.assetType}</td>
                  <td className="table-cell text-gray-600">{[asset.brand, asset.model].filter(Boolean).join(' ')}</td>
                  <td className="table-cell font-mono text-xs">{asset.serialNumber || '—'}</td>
                  <td className="table-cell"><StatusBadge status={asset.category} /></td>
                  <td className="table-cell"><StatusBadge status={asset.status} /></td>
                  <td className="table-cell text-gray-500">{asset.location || '—'}</td>
                  <td className="table-cell text-gray-500 text-xs">
                    {asset.warrantyExpiry ? format(new Date(asset.warrantyExpiry), 'dd MMM yy') : '—'}
                  </td>
                  <td className="table-cell">
                    <Link to={`/assets/${asset.id}`} className="text-blue-600 hover:text-blue-800">
                      <Eye className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-secondary p-2 disabled:opacity-40">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="btn-secondary p-2 disabled:opacity-40">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Asset Modal */}
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setForm(EMPTY); }} title="Add New Asset" size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Asset Type *</label>
              <select className="input" required value={form.assetType} onChange={e => setForm(f => ({ ...f, assetType: e.target.value }))}>
                <option value="">Select type</option>
                {ASSET_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Category *</label>
              <select className="input" required value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Brand</label>
              <input className="input" value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} placeholder="e.g. Dell, HP" />
            </div>
            <div>
              <label className="label">Model</label>
              <input className="input" value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} placeholder="Model number" />
            </div>
            <div>
              <label className="label">Serial Number</label>
              <input className="input" value={form.serialNumber} onChange={e => setForm(f => ({ ...f, serialNumber: e.target.value }))} />
            </div>
            <div>
              <label className="label">Asset Tag</label>
              <input className="input" value={form.assetTag} onChange={e => setForm(f => ({ ...f, assetTag: e.target.value }))} />
            </div>
            <div>
              <label className="label">Purchase Date</label>
              <input type="date" className="input" value={form.purchaseDate} onChange={e => setForm(f => ({ ...f, purchaseDate: e.target.value }))} />
            </div>
            <div>
              <label className="label">Warranty Expiry</label>
              <input type="date" className="input" value={form.warrantyExpiry} onChange={e => setForm(f => ({ ...f, warrantyExpiry: e.target.value }))} />
            </div>
            <div>
              <label className="label">Vendor Name</label>
              <input className="input" value={form.vendorName} onChange={e => setForm(f => ({ ...f, vendorName: e.target.value }))} />
            </div>
            <div>
              <label className="label">Invoice Number</label>
              <input className="input" value={form.invoiceNumber} onChange={e => setForm(f => ({ ...f, invoiceNumber: e.target.value }))} />
            </div>
            <div>
              <label className="label">Cost (₹)</label>
              <input type="number" className="input" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: e.target.value }))} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Location</label>
              <input className="input" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Office / Branch" />
            </div>
            <div>
              <label className="label">Department</label>
              <input className="input" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => { setModalOpen(false); setForm(EMPTY); }}>Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : 'Create Asset'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
