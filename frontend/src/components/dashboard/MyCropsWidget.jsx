import { Link } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { cropApi } from '../../api/services';
import { StatusBadge } from '../common/Badges';
import { formatDate } from '../../utils/helpers';
import LoadingSpinner from '../common/LoadingSpinner';
import { ArrowRight, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MyCropsWidget() {
  const { user } = useAuth();
  const { data: crops, loading } = useFetch(() => cropApi.getMyCrops());

  if (user?.role !== 'FARMER') return null;

  return (
    <div className="bg-white rounded-2xl border border-earth-100 shadow-sm">
      <div className="flex items-center justify-between px-5 py-4 border-b border-earth-50">
        <h3 className="font-display text-base text-earth-900">My Crops</h3>
        <Link
          to="/my-crops"
          className="flex items-center gap-1 text-xs font-body text-forest-600 hover:text-forest-700"
        >
          Manage <ArrowRight size={12} />
        </Link>
      </div>

      {loading ? (
        <div className="py-8">
          <LoadingSpinner />
        </div>
      ) : !crops?.length ? (
        <div className="flex flex-col items-center py-8 gap-3">
          <p className="font-body text-earth-400 text-sm">No crops added yet</p>
          <Link
            to="/my-crops"
            className="flex items-center gap-1 text-xs text-forest-600 font-medium hover:text-forest-700"
          >
            <Plus size={13} /> Add your first crop
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-earth-50">
          {crops.slice(0, 4).map((c) => (
            <div key={c.id} className="flex items-center gap-3 px-5 py-3">
              <div className="w-8 h-8 rounded-lg bg-forest-50 border border-forest-100 flex items-center justify-center text-base">
                🌾
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-body text-sm text-earth-800 font-medium">{c.cropName}</p>
                <p className="font-body text-xs text-earth-400">
                  {c.district}, {c.state} · Sown {formatDate(c.sowingDate)}
                </p>
              </div>
              <StatusBadge status={c.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
