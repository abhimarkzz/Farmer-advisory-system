import { advisoryTypeLabel } from '../../utils/helpers';
import { SlidersHorizontal, X } from 'lucide-react';

const TYPES = [
  'PEST_DISEASE',
  'WEATHER_ALERT',
  'SOWING_RECOMMENDATION',
  'IRRIGATION',
  'FERTILIZER',
  'HARVEST',
  'MARKET',
  'GENERAL',
];
const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const typeIcon = {
  PEST_DISEASE: '🐛',
  WEATHER_ALERT: '⛈️',
  SOWING_RECOMMENDATION: '🌱',
  IRRIGATION: '💧',
  FERTILIZER: '🧪',
  HARVEST: '🌾',
  MARKET: '📈',
  GENERAL: '📋',
};

export default function AdvisoryFilters({ filters, onChange, onClear }) {
  const hasActive = filters.type || filters.severity || filters.search;

  return (
    <div className="bg-white rounded-2xl border border-earth-100 shadow-sm p-4 mb-5">
      {/* Search */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 relative">
          <SlidersHorizontal
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-earth-300"
          />
          <input
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            placeholder="Search advisories…"
            className="input-field pl-9"
          />
        </div>
        {hasActive && (
          <button
            onClick={onClear}
            className="flex items-center gap-1 px-3 py-2 text-xs font-body text-red-500 border border-red-100 rounded-xl hover:bg-red-50 transition-colors"
          >
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Type chips */}
      <div className="mb-3">
        <p className="font-body text-xs text-earth-400 uppercase tracking-wide mb-2">
          Advisory Type
        </p>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => onChange('type', filters.type === t ? '' : t)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-body font-medium border transition-all ${
                filters.type === t
                  ? 'bg-forest-600 text-white border-forest-600 shadow-sm'
                  : 'bg-earth-50 text-earth-600 border-earth-200 hover:border-earth-300'
              }`}
            >
              <span>{typeIcon[t]}</span>
              {advisoryTypeLabel(t)}
            </button>
          ))}
        </div>
      </div>

      {/* Severity chips */}
      <div>
        <p className="font-body text-xs text-earth-400 uppercase tracking-wide mb-2">Severity</p>
        <div className="flex gap-2 flex-wrap">
          {SEVERITIES.map((s) => {
            const colors = {
              LOW: {
                active: 'bg-forest-600 text-white border-forest-600',
                idle: 'bg-forest-50 text-forest-600 border-forest-200',
              },
              MEDIUM: {
                active: 'bg-amber-500 text-white border-amber-500',
                idle: 'bg-amber-50 text-amber-600 border-amber-200',
              },
              HIGH: {
                active: 'bg-orange-500 text-white border-orange-500',
                idle: 'bg-orange-50 text-orange-600 border-orange-200',
              },
              CRITICAL: {
                active: 'bg-red-600 text-white border-red-600',
                idle: 'bg-red-50 text-red-600 border-red-200',
              },
            };
            const c = colors[s];
            return (
              <button
                key={s}
                onClick={() => onChange('severity', filters.severity === s ? '' : s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-body font-medium border transition-all ${
                  filters.severity === s ? c.active : c.idle
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
