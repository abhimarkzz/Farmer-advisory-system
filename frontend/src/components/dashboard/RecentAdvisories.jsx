import { Link } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { advisoryApi } from '../../api/services';
import { SeverityBadge, AdvisoryTypeBadge } from '../common/Badges';
import { timeAgo } from '../../utils/helpers';
import LoadingSpinner from '../common/LoadingSpinner';
import { ArrowRight } from 'lucide-react';

export default function RecentAdvisories() {
  const { data, loading } = useFetch(() => advisoryApi.list({ page: 0, size: 5 }));
  const advisories = data?.content || [];

  return (
    <div className="bg-white rounded-2xl border border-earth-100 shadow-sm">
      <div className="flex items-center justify-between px-5 py-4 border-b border-earth-50">
        <h3 className="font-display text-base text-earth-900">Recent Advisories</h3>
        <Link
          to="/advisories"
          className="flex items-center gap-1 text-xs font-body text-forest-600 hover:text-forest-700"
        >
          View all <ArrowRight size={12} />
        </Link>
      </div>

      {loading ? (
        <div className="py-8">
          <LoadingSpinner />
        </div>
      ) : advisories.length === 0 ? (
        <p className="text-center py-8 text-earth-400 text-sm font-body">No advisories yet</p>
      ) : (
        <div className="divide-y divide-earth-50">
          {advisories.map((a) => (
            <Link
              key={a.id}
              to={`/advisories/${a.id}`}
              className="flex items-start gap-3 px-5 py-3.5 hover:bg-earth-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="font-body text-sm text-earth-800 font-medium truncate">{a.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <AdvisoryTypeBadge type={a.advisoryType} />
                  <span className="font-body text-xs text-earth-400">{timeAgo(a.createdAt)}</span>
                </div>
              </div>
              <SeverityBadge severity={a.severity} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
