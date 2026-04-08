import { useParams, useNavigate } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { advisoryApi } from '../../api/services';
import AppLayout from '../../components/layout/AppLayout';
import { SeverityBadge, AdvisoryTypeBadge } from '../../components/common/Badges';
import { formatDateTime, advisoryTypeLabel } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { ArrowLeft } from 'lucide-react';

export default function AdvisoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: advisory, loading } = useFetch(() => advisoryApi.getById(id), [id]);

  return (
    <AppLayout title="Advisory Detail">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-body text-earth-500 hover:text-earth-800 mb-5 transition-colors"
      >
        <ArrowLeft size={15} /> Back
      </button>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : !advisory ? (
        <p className="text-center py-20 font-body text-earth-400">Advisory not found</p>
      ) : (
        <div className="max-w-3xl">
          <div className="bg-white rounded-2xl border border-earth-100 shadow-sm p-6">
            <div className="flex items-start gap-3 mb-4">
              <div className="text-3xl">
                {{
                  PEST_DISEASE: '🐛',
                  WEATHER_ALERT: '⛈️',
                  SOWING_RECOMMENDATION: '🌱',
                  IRRIGATION: '💧',
                  FERTILIZER: '🧪',
                  HARVEST: '🌾',
                  MARKET: '📈',
                  GENERAL: '📋',
                }[advisory.advisoryType] || '📋'}
              </div>
              <div className="flex-1">
                <h2 className="font-display text-xl text-earth-900">{advisory.title}</h2>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <AdvisoryTypeBadge type={advisory.advisoryType} />
                  <SeverityBadge severity={advisory.severity} />
                </div>
              </div>
            </div>

            <p className="font-body text-earth-700 leading-relaxed mb-6">{advisory.content}</p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-earth-50">
              {[
                { label: 'Expert', value: advisory.expertName || 'System' },
                { label: 'Crop', value: advisory.cropName || 'All crops' },
                { label: 'Region', value: advisory.targetRegion || 'All regions' },
                { label: 'Season', value: advisory.targetSeason || 'All seasons' },
                { label: 'Soil', value: advisory.targetSoilType || 'All soils' },
                { label: 'Posted', value: formatDateTime(advisory.createdAt) },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="font-body text-xs text-earth-400 uppercase tracking-wide">
                    {label}
                  </p>
                  <p className="font-body text-sm text-earth-700 font-medium mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
