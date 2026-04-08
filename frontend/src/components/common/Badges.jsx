import { severityColor, advisoryTypeLabel, advisoryTypeIcon } from '../../utils/helpers';

export function SeverityBadge({ severity }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${severityColor(severity)}`}
    >
      {severity}
    </span>
  );
}

export function AdvisoryTypeBadge({ type }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-100 text-sky-700 border border-sky-200">
      <span>{advisoryTypeIcon(type)}</span>
      {advisoryTypeLabel(type)}
    </span>
  );
}

export function RoleBadge({ role }) {
  const colors = {
    FARMER: 'bg-sky-100 text-sky-700 border-sky-200',
    EXPERT: 'bg-forest-100 text-forest-700 border-forest-200',
    ADMIN: 'bg-earth-100 text-earth-700 border-earth-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[role] || ''}`}
    >
      {role}
    </span>
  );
}

export function StatusBadge({ status }) {
  const colors = {
    ACTIVE: 'bg-forest-100 text-forest-700 border-forest-200',
    INACTIVE: 'bg-gray-100 text-gray-600 border-gray-200',
    SUSPENDED: 'bg-red-100 text-red-700 border-red-200',
    GROWING: 'bg-forest-100 text-forest-700 border-forest-200',
    HARVESTED: 'bg-earth-100 text-earth-700 border-earth-200',
    FAILED: 'bg-red-100 text-red-600 border-red-200',
    ABANDONED: 'bg-gray-100 text-gray-500 border-gray-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[status] || ''}`}
    >
      {status}
    </span>
  );
}
