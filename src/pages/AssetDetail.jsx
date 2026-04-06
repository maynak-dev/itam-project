import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';
import { ArrowLeft, Edit2, Save, X } from 'lucide-react';
import { format } from 'date-fns';

export default function AssetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canEdit = ['ADMIN', 'IT_TEAM'].includes(user?.role);

  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/assets/${id}`)
      .then(r => { setAsset(r.data); setForm(r.data); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/assets/${id}`, form);
      setAsset(res.data);
      setEditing(false);
      toast.success('Asset updated!');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Update failed');
    } finally { setSaving(false); }
  };

  if (loading) return <div className="p-6"><div className="h-8 w-48 bg-gray-200 rounded animate-pulse" /></div>;
  if (!asset) return <div className="p-6 text-gray-500">Asset not found</div>;

  const Field = ({ label, value, field, type = 'text' }) => (
    <div>
      <label className="label">{label}</label>
      {editing && canEdit && field ? (
        <input
          type={type}
          className="input"
          value={form[field] || ''}
          onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
        />
      ) : (
        <p className="text-sm text-gray-900 py-2">{value || '—'}</p>
      )}
    </div>
  );

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/assets')} className="text-gray-400 hover:text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{asset.assetType} — {asset.brand || ''}</h1>
            <p className="text-sm font-mono text-blue-600">{asset.assetId}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={asset.status} />
          {canEdit && !editing && (
            <button onClick={() => setEditing(true)} className="btn-secondary flex items-center gap-2">
              <Edit2 className="w-4 h-4" /> Edit
            </button>
          )}
          {editing && (
            <>
              <button onClick={() => setEditing(false)} className="btn-secondary flex items-center gap-2">
                <X className="w-4 h-4" /> Cancel
              </button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Asset Info */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Asset Details</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3">
          <Field label="Asset ID" value={asset.assetId} />
          <Field label="Asset Type" value={asset.assetType} field="assetType" />
          <Field label="Category" value={asset.category} />
          <Field label="Brand" value={asset.brand} field="brand" />
          <Field label="Model" value={asset.model} field="model" />
          <Field label="Serial Number" value={asset.serialNumber} field="serialNumber" />
          <Field label="Asset Tag" value={asset.assetTag} field="assetTag" />
          <Field label="Vendor" value={asset.vendorName} field="vendorName" />
          <Field label="Invoice No." value={asset.invoiceNumber} field="invoiceNumber" />
          <Field label="Cost" value={asset.cost ? `₹${asset.cost.toLocaleString()}` : null} />
          <Field label="Purchase Date" value={asset.purchaseDate ? format(new Date(asset.purchaseDate), 'dd MMM yyyy') : null} field="purchaseDate" type="date" />
          <Field label="Warranty Expiry" value={asset.warrantyExpiry ? format(new Date(asset.warrantyExpiry), 'dd MMM yyyy') : null} field="warrantyExpiry" type="date" />
          <Field label="Location" value={asset.location} field="location" />
          <Field label="Department" value={asset.department} field="department" />
        </div>
      </div>

      {/* Assignment History */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Assignment History</h2>
        {asset.assignments?.length === 0 ? (
          <p className="text-sm text-gray-400">No assignments yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-200">
                {['Employee', 'Assigned On', 'Expected Return', 'Condition', 'Acknowledged'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {asset.assignments?.map(a => (
                  <tr key={a.id}>
                    <td className="table-cell">{a.employee?.name}</td>
                    <td className="table-cell">{format(new Date(a.assignmentDate), 'dd MMM yyyy')}</td>
                    <td className="table-cell">{a.expectedReturn ? format(new Date(a.expectedReturn), 'dd MMM yyyy') : '—'}</td>
                    <td className="table-cell">{a.conditionGiven}</td>
                    <td className="table-cell"><StatusBadge status={a.acknowledged ? 'APPROVED' : 'PENDING'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Maintenance History */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Maintenance History</h2>
        {asset.maintenance?.length === 0 ? (
          <p className="text-sm text-gray-400">No maintenance records</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-200">
                {['Ticket ID', 'Issue', 'Reported', 'Status', 'Cost'].map(h => (
                  <th key={h} className="table-header">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {asset.maintenance?.map(m => (
                  <tr key={m.id}>
                    <td className="table-cell font-mono text-xs">{m.ticketId}</td>
                    <td className="table-cell">{m.issueDescription}</td>
                    <td className="table-cell">{format(new Date(m.reportedDate), 'dd MMM yyyy')}</td>
                    <td className="table-cell"><StatusBadge status={m.status} /></td>
                    <td className="table-cell">{m.cost ? `₹${m.cost}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
