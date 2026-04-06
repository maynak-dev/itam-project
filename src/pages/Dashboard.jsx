import { useEffect, useState } from 'react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import {
  Package, Users, ClipboardList, Wrench, ArchiveX, Clock,
  AlertTriangle, Key, TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
        <p className="text-sm text-gray-500">{label}</p>
        {sub && <p className="text-xs text-orange-500 font-medium">{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/summary').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="p-6 space-y-4">
      <div className="h-8 w-64 bg-gray-200 rounded animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />)}
      </div>
    </div>
  );

  const s = data?.stats;
  const a = data?.alerts;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm">Welcome back, {user?.employee?.name || user?.email}</p>
      </div>

      {/* Alerts */}
      {(a?.warrantyExpiringSoon > 0 || a?.licenseExpiringSoon > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            {a.warrantyExpiringSoon > 0 && <p><strong>{a.warrantyExpiringSoon}</strong> asset(s) warranty expiring in 30 days.</p>}
            {a.licenseExpiringSoon > 0 && <p><strong>{a.licenseExpiringSoon}</strong> license(s) expiring in 30 days.</p>}
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total Assets" value={s?.totalAssets} icon={Package} color="bg-blue-100 text-blue-600" />
        <StatCard label="Assets In Use" value={s?.inUse} icon={TrendingUp} color="bg-green-100 text-green-600" />
        <StatCard label="Available" value={s?.available} icon={Package} color="bg-emerald-100 text-emerald-600" />
        <StatCard label="Under Maintenance" value={s?.underMaintenance} icon={Wrench} color="bg-orange-100 text-orange-600" />
        <StatCard label="Retired" value={s?.retired} icon={ArchiveX} color="bg-gray-100 text-gray-600" />
        <StatCard label="Pending Requests" value={s?.pendingRequests} icon={ClipboardList} color="bg-yellow-100 text-yellow-600" />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Assignments */}
        <div className="card">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Recent Assignments</h2>
          {data?.recentAssignments?.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">No recent assignments</p>
          ) : (
            <div className="space-y-3">
              {data?.recentAssignments?.map(a => (
                <div key={a.id} className="flex items-center justify-between gap-3 py-2 border-b border-gray-100 last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{a.asset?.assetType} — {a.asset?.brand}</p>
                    <p className="text-xs text-gray-500">{a.employee?.name} · {format(new Date(a.assignmentDate), 'dd MMM yyyy')}</p>
                  </div>
                  <StatusBadge status={a.acknowledged ? 'APPROVED' : 'PENDING'} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Open Maintenance */}
        <div className="card">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Open Maintenance Tickets</h2>
          {data?.recentMaintenance?.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">No open tickets</p>
          ) : (
            <div className="space-y-3">
              {data?.recentMaintenance?.map(m => (
                <div key={m.id} className="flex items-center justify-between gap-3 py-2 border-b border-gray-100 last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{m.ticketId}</p>
                    <p className="text-xs text-gray-500 truncate">{m.issueDescription}</p>
                  </div>
                  <StatusBadge status={m.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
