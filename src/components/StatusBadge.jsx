const STATUS_STYLES = {
  // Asset
  AVAILABLE: 'bg-green-100 text-green-700',
  IN_USE: 'bg-blue-100 text-blue-700',
  REPAIR: 'bg-orange-100 text-orange-700',
  RETIRED: 'bg-gray-100 text-gray-600',
  // Request
  PENDING: 'bg-yellow-100 text-yellow-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  // Maintenance
  OPEN: 'bg-red-100 text-red-700',
  IN_PROGRESS: 'bg-orange-100 text-orange-700',
  CLOSED: 'bg-green-100 text-green-700',
  // License
  ACTIVE: 'bg-green-100 text-green-700',
  EXPIRED: 'bg-red-100 text-red-700',
  // Employee
  INACTIVE: 'bg-gray-100 text-gray-600',
  // Hardware
  HARDWARE: 'bg-purple-100 text-purple-700',
  SOFTWARE: 'bg-cyan-100 text-cyan-700',
};

const STATUS_LABELS = {
  IN_USE: 'In Use',
  IN_PROGRESS: 'In Progress',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-gray-100 text-gray-600';
  const label = STATUS_LABELS[status] || status?.replace(/_/g, ' ');
  return <span className={`badge ${style}`}>{label}</span>;
}
