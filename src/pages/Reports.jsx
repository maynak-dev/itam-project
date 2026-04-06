import { useEffect, useState } from 'react';
import api from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import { FileText, AlertTriangle, Key } from 'lucide-react';
import { format } from 'date-fns';

const TABS = [
  { key: 'inventory', label: 'Asset Inventory', icon: FileText },
  { key: 'warranty', label: 'Warranty Expiry', icon: AlertTriangle },
  { key: 'license', label: 'License Expiry', icon: Key },
];

export default function Reports() {
  const [tab, setTab] = useState('inventory');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const endpoints = {
      inventory: '/dashboard/reports/asset-inventory',
      warranty: '/dashboard/reports/warranty-expiry',
      license: '/dashboard/reports/license-expiry',
    };
    api.get(endpoints[tab]).then(r => setData(r.data)).finally(() => setLoading(false));
  }, [tab]);

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-sm text-gray-500">Generate and view asset reports</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              tab === key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          {tab === 'inventory' && (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>{['Asset ID', 'Type', 'Brand', 'Category', 'Status', 'Location', 'Assigned To', 'Purchase Date', 'Warranty'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={9} className="text-center py-8"><div className="inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></td></tr>
                  : data.length === 0 ? <tr><td colSpan={9} className="text-center py-8 text-gray-400">No data</td></tr>
                    : data.map(a => (
                      <tr key={a.id} className="hover:bg-gray-50">
                        <td className="table-cell font-mono text-xs text-blue-600">{a.assetId}</td>
                        <td className="table-cell">{a.assetType}</td>
                        <td className="table-cell text-gray-600">{a.brand || '—'}</td>
                        <td className="table-cell"><StatusBadge status={a.category} /></td>
                        <td className="table-cell"><StatusBadge status={a.status} /></td>
                        <td className="table-cell text-gray-500">{a.location || '—'}</td>
                        <td className="table-cell text-gray-600">{a.assignments?.[0]?.employee?.name || '—'}</td>
                        <td className="table-cell text-xs text-gray-500">{a.purchaseDate ? format(new Date(a.purchaseDate), 'dd MMM yy') : '—'}</td>
                        <td className="table-cell text-xs text-gray-500">{a.warrantyExpiry ? format(new Date(a.warrantyExpiry), 'dd MMM yy') : '—'}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          )}

          {tab === 'warranty' && (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>{['Asset ID', 'Type', 'Brand', 'Status', 'Location', 'Warranty Expiry', 'Days Left'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={7} className="text-center py-8"><div className="inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></td></tr>
                  : data.length === 0 ? <tr><td colSpan={7} className="text-center py-8 text-gray-400">No upcoming warranty expirations</td></tr>
                    : data.map(a => {
                      const daysLeft = Math.ceil((new Date(a.warrantyExpiry) - new Date()) / (1000 * 60 * 60 * 24));
                      return (
                        <tr key={a.id} className="hover:bg-gray-50">
                          <td className="table-cell font-mono text-xs text-blue-600">{a.assetId}</td>
                          <td className="table-cell">{a.assetType}</td>
                          <td className="table-cell text-gray-600">{a.brand || '—'}</td>
                          <td className="table-cell"><StatusBadge status={a.status} /></td>
                          <td className="table-cell text-gray-500">{a.location || '—'}</td>
                          <td className="table-cell text-sm">{format(new Date(a.warrantyExpiry), 'dd MMM yyyy')}</td>
                          <td className="table-cell">
                            <span className={`badge ${daysLeft <= 30 ? 'bg-red-100 text-red-700' : daysLeft <= 90 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                              {daysLeft}d
                            </span>
                          </td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          )}

          {tab === 'license' && (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>{['License ID', 'Software', 'Total Users', 'Assigned', 'Expiry Date', 'Days Left', 'Status'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={7} className="text-center py-8"><div className="inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></td></tr>
                  : data.length === 0 ? <tr><td colSpan={7} className="text-center py-8 text-gray-400">No upcoming license expirations</td></tr>
                    : data.map(l => {
                      const daysLeft = l.expiryDate ? Math.ceil((new Date(l.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;
                      return (
                        <tr key={l.id} className="hover:bg-gray-50">
                          <td className="table-cell font-mono text-xs">{l.licenseId}</td>
                          <td className="table-cell font-medium">{l.softwareName}</td>
                          <td className="table-cell">{l.totalUsers}</td>
                          <td className="table-cell">{l.assignments?.length || 0}</td>
                          <td className="table-cell">{l.expiryDate ? format(new Date(l.expiryDate), 'dd MMM yyyy') : '—'}</td>
                          <td className="table-cell">
                            {daysLeft !== null && (
                              <span className={`badge ${daysLeft <= 30 ? 'bg-red-100 text-red-700' : daysLeft <= 90 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                                {daysLeft}d
                              </span>
                            )}
                          </td>
                          <td className="table-cell"><StatusBadge status={l.status} /></td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <p className="text-xs text-gray-400">Showing live data. Warranty/License expiry reports show future dates only.</p>
    </div>
  );
}
