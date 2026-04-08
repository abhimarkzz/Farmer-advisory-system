export default function StatCard({ icon, label, value, sub, color = 'forest', trend }) {
  const colors = {
    forest: 'bg-forest-50 text-forest-600 border-forest-100',
    amber: 'bg-amber-50  text-amber-600  border-amber-100',
    sky: 'bg-sky-50    text-sky-600    border-sky-100',
    earth: 'bg-earth-50  text-earth-600  border-earth-100',
    red: 'bg-red-50    text-red-600    border-red-100',
  };
  return (
    <div className="stat-card flex items-start gap-4">
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl border ${colors[color]}`}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-body text-xs text-earth-400 font-medium uppercase tracking-wide">
          {label}
        </p>
        <p className="font-display text-2xl text-earth-900 mt-0.5 leading-none">{value ?? '—'}</p>
        {sub && <p className="font-body text-xs text-earth-400 mt-1">{sub}</p>}
      </div>
      {trend && (
        <span
          className={`text-xs font-medium font-body ${trend > 0 ? 'text-forest-600' : 'text-red-500'}`}
        >
          {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}%
        </span>
      )}
    </div>
  );
}
