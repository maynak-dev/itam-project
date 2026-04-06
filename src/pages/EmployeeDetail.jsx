import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import { ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';

export default function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/employees/${id}`).then(r => setEmployee(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-6"><div className="h-8 w-48 bg-gray-200 rounded animate-pulse" /></div>;
  if (!employee) return <div className="p-6 text-gray-500">Employee not found</div>;

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/employees')} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{employee.name}</h1>
          <p className="text-sm font-mono text-blue-600">{employee.employeeId}</p>
        </div>
        <StatusBadge status={employee.status} />
      </div>

      {/* Info */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Employee Details</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 text-sm">
          {[
            ['Department', employee.department], ['Designation', employee.designation],
            ['Email', employee.email], ['Mobile', employee.mobile],
            ['Plant', employee.plant], ['Location', employee.location],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs font-medium text-gray-500 mb-0.5">{label}</p>
              <p className="text-gray-900">{value || '—'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Current Assets */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Assignment History</h2>
        {employee.assignments?.length === 0 ? (
          <p className="text-sm text-gray-400">No assignments</p>
        ) : (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200">
              {['Asset', 'Type', 'Assigned On', 'Expected Return', 'Condition', 'Status'].map(h => (
                <th key={h} className="table-header">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {employee.assignments?.map(a => (
                <tr key={a.id}>
                  <td className="table-cell font-mono text-xs text-blue-600">{a.asset?.assetId}</td>
                  <td className="table-cell">{a.asset?.assetType}</td>
                  <td className="table-cell">{format(new Date(a.assignmentDate), 'dd MMM yyyy')}</td>
                  <td className="table-cell">{a.expectedReturn ? format(new Date(a.expectedReturn), 'dd MMM yyyy') : '—'}</td>
                  <td className="table-cell">{a.conditionGiven}</td>
                  <td className="table-cell"><StatusBadge status={a.acknowledged ? 'APPROVED' : 'PENDING'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Requests */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Asset Requests</h2>
        {employee.requests?.length === 0 ? (
          <p className="text-sm text-gray-400">No requests</p>
        ) : (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200">
              {['Request ID', 'Asset Type', 'Date', 'Required By', 'Status'].map(h => (
                <th key={h} className="table-header">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {employee.requests?.map(r => (
                <tr key={r.id}>
                  <td className="table-cell font-mono text-xs">{r.requestId}</td>
                  <td className="table-cell">{r.assetType}</td>
                  <td className="table-cell">{format(new Date(r.requestDate), 'dd MMM yyyy')}</td>
                  <td className="table-cell">{r.requiredDate ? format(new Date(r.requiredDate), 'dd MMM yyyy') : '—'}</td>
                  <td className="table-cell"><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
