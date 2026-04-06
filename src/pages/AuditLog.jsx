import { useEffect, useState } from 'react';
import api from '../lib/api';
import { format } from 'date-fns';

const ENTITY_COLORS = {
  Asset: 'bg-blue-100 text-blue-700',
  Assignment: 'bg-green-100 text-green-700',
  AssetReturn: 'bg-orange-100 text-orange-700',
  Maintenance: 'bg-red-100 text-red-700',
  License: 'bg-purple-100 text-purple-700',
};

const ACTION_COLORS = {
  CREATE: 'bg-green-100 text-green-700',
  UPDATE: 'bg-blue-100 text-blue-700',
  DELETE: 'bg-red-100 text-red-700',
  ASSIGN: 'bg-purple-100 text-purple-700',
  RETURN: 'bg-orange-100 text-orange-700',
};

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterEntity, setFilterEntity] = useState('');
  const [page, setPage] = useState(1);
  const limit = 30;

  useEffect(() => {
    setLoading(true);
    api.get('/audit', { params: { entity: filterEntity, page, limit } })
      .then(r => { setLogs(r.data.logs); setTotal(r.data.total); })
      .finally(() => setLoading(false));
  }, [filterEntity, page]);

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
        <p className="text-sm text-gray-500">{total} total entries</p>
      </div>

      <div className="flex gap-3">
        <select className="input w-auto" value={filterEntity} onChange={e => { setFilterEntity(e.target.value); setPage(1); }}>
          <option value="">All Entities</option>
          {Object.keys(ENTITY_COLORS).map(e => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['Timestamp', 'User', 'Action', 'Entity', 'Entity ID', 'Details'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(8)].map((_, i) => <tr key={i}>{[...Array(6)].map((_, j) => <td key={j} className="table-cell"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}</tr>)
              ) : logs.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">No audit logs found</td></tr>
              ) : logs.map(log => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="table-cell text-xs text-gray-500 whitespace-nowrap">
                    {format(new Date(log.createdAt), 'dd MMM yy HH:mm')}
                  </td>
                  <td className="table-cell text-xs">{log.user?.email}</td>
                  <td className="table-cell">
                    <span className={`badge ${ACTION_COLORS[log.action] || 'bg-gray-100 text-gray-600'}`}>{log.action}</span>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${ENTITY_COLORS[log.entity] || 'bg-gray-100 text-gray-600'}`}>{log.entity}</span>
                  </td>
                  <td className="table-cell font-mono text-xs text-gray-400">{log.entityId?.slice(0, 8) || '—'}</td>
                  <td className="table-cell text-xs text-gray-500 max-w-[200px] truncate">
                    {log.details ? JSON.stringify(log.details).slice(0, 80) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {Math.ceil(total / limit) > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <p className="text-sm text-gray-500">Page {page} of {Math.ceil(total / limit)}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-secondary px-3 py-1 text-sm disabled:opacity-40">Previous</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / limit)} className="btn-secondary px-3 py-1 text-sm disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
