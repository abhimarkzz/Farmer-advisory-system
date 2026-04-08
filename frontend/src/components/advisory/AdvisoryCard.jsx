import { Link } from 'react-router-dom';
import { SeverityBadge, AdvisoryTypeBadge } from '../common/Badges';
import { timeAgo } from '../../utils/helpers';
import { MapPin, Calendar, Sprout, User } from 'lucide-react';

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

const severityBorder = {
  LOW: 'border-l-forest-400',
  MEDIUM: 'border-l-amber-400',
  HIGH: 'border-l-orange-400',
  CRITICAL: 'border-l-red-500',
};

// ─── Full card (for list view) ────────────────────────────────────────────────
export function AdvisoryCard({ advisory, compact = false }) {
  return (
    <Link
      to={`/advisories/${advisory.id}`}
      className={`bg-white rounded-2xl border border-earth-100 border-l-4 ${severityBorder[advisory.severity] || 'border-l-earth-200'} shadow-sm card-hover flex gap-4 p-5 block`}
    >
      <div className="text-2xl mt-0.5 shrink-0">{typeIcon[advisory.advisoryType] || '📋'}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3 mb-1">
          <p className="font-body font-semibold text-earth-900 leading-snug">{advisory.title}</p>
          <SeverityBadge severity={advisory.severity} />
        </div>

        {!compact && (
          <p className="font-body text-sm text-earth-500 line-clamp-2 mb-3 leading-relaxed">
            {advisory.content}
          </p>
        )}

        <div className="flex items-center gap-3 flex-wrap mt-2">
          <AdvisoryTypeBadge type={advisory.advisoryType} />

          {advisory.cropName && (
            <span className="flex items-center gap-1 font-body text-xs text-earth-400">
              <Sprout size={11} /> {advisory.cropName}
            </span>
          )}
          {advisory.targetRegion && (
            <span className="flex items-center gap-1 font-body text-xs text-earth-400">
              <MapPin size={11} /> {advisory.targetRegion}
            </span>
          )}
          {advisory.targetSeason && (
            <span className="flex items-center gap-1 font-body text-xs text-earth-400">
              <Calendar size={11} /> {advisory.targetSeason}
            </span>
          )}
          {advisory.expertName && (
            <span className="flex items-center gap-1 font-body text-xs text-earth-400">
              <User size={11} /> {advisory.expertName}
            </span>
          )}
          <span className="font-body text-xs text-earth-300 ml-auto">
            {timeAgo(advisory.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Engine-generated (transient, no ID) ──────────────────────────────────────
export function RecommendationCard({ advisory }) {
  const severity = advisory.severity || 'LOW';
  return (
    <div
      className={`bg-white rounded-2xl border border-earth-100 border-l-4 ${severityBorder[severity]} shadow-sm p-5 flex gap-4`}
    >
      <div className="text-2xl mt-0.5 shrink-0">{typeIcon[advisory.advisoryType] || '📋'}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3 mb-1">
          <p className="font-body font-semibold text-earth-900 leading-snug">{advisory.title}</p>
          <SeverityBadge severity={severity} />
        </div>
        <p className="font-body text-sm text-earth-500 leading-relaxed mb-3">{advisory.content}</p>
        <div className="flex items-center gap-2">
          <AdvisoryTypeBadge type={advisory.advisoryType} />
          <span className="text-xs font-body text-forest-600 bg-forest-50 border border-forest-200 px-2 py-0.5 rounded-full">
            🤖 AI Generated
          </span>
        </div>
      </div>
    </div>
  );
}
