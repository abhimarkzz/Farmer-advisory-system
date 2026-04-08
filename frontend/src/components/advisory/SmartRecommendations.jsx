import { useState } from 'react';
import { advisoryApi, cropApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import { RecommendationCard } from './AdvisoryCard';
import LoadingSpinner from '../common/LoadingSpinner';
import { Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';

const SOILS = ['LOAMY', 'SANDY', 'CLAY', 'BLACK', 'RED', 'SILT'];

export default function SmartRecommendations() {
  const { data: crops } = useFetch(() => cropApi.getAll());

  const [params, setParams] = useState({
    district: 'Hyderabad',
    state: 'Telangana',
    cropId: '',
    soilType: '',
  });
  const [recs, setRecs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(true);

  const h = (e) => setParams((p) => ({ ...p, [e.target.name]: e.target.value }));

  const fetch_ = async () => {
    setLoading(true);
    try {
      const q = { district: params.district, state: params.state };
      if (params.cropId) q.cropId = params.cropId;
      if (params.soilType) q.soilType = params.soilType;
      const { data } = await advisoryApi.getRecommendations(q);
      setRecs(data);
    } catch {
      toast.error('Could not fetch recommendations');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-forest-50 to-sky-50 rounded-2xl border border-forest-100 shadow-sm mb-5">
      {/* Header toggle */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4"
      >
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-forest-600" />
          <span className="font-display text-base text-forest-900">Smart Recommendations</span>
          <span className="text-xs font-body text-forest-500 bg-forest-100 px-2 py-0.5 rounded-full border border-forest-200">
            AI-powered
          </span>
        </div>
        {open ? (
          <ChevronUp size={16} className="text-earth-400" />
        ) : (
          <ChevronDown size={16} className="text-earth-400" />
        )}
      </button>

      {open && (
        <div className="px-5 pb-5">
          {/* Input row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <div>
              <label className="block font-body text-xs text-earth-500 mb-1">District</label>
              <input
                name="district"
                value={params.district}
                onChange={h}
                className="input-field"
                placeholder="Hyderabad"
              />
            </div>
            <div>
              <label className="block font-body text-xs text-earth-500 mb-1">State</label>
              <input
                name="state"
                value={params.state}
                onChange={h}
                className="input-field"
                placeholder="Telangana"
              />
            </div>
            <div>
              <label className="block font-body text-xs text-earth-500 mb-1">Crop (optional)</label>
              <select name="cropId" value={params.cropId} onChange={h} className="input-field">
                <option value="">Any crop</option>
                {crops?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-body text-xs text-earth-500 mb-1">Soil Type</label>
              <select name="soilType" value={params.soilType} onChange={h} className="input-field">
                <option value="">Any soil</option>
                {SOILS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={fetch_}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-forest-600 text-white rounded-xl text-sm font-body font-medium hover:bg-forest-700 transition-colors disabled:opacity-50 mb-4"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{' '}
                Analysing…
              </>
            ) : (
              <>
                <Sparkles size={14} /> Get Recommendations
              </>
            )}
          </button>

          {/* Results */}
          {recs !== null &&
            (recs.length === 0 ? (
              <p className="text-center py-6 font-body text-earth-400 text-sm">
                No recommendations for current conditions.
              </p>
            ) : (
              <div className="space-y-3">
                <p className="font-body text-xs text-earth-400">
                  {recs.length} recommendations for {params.district}, {params.state}
                </p>
                {recs.map((r, i) => (
                  <RecommendationCard key={i} advisory={r} />
                ))}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
