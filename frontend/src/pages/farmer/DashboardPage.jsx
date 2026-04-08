import { useFetch } from '../../hooks/useFetch';
import { advisoryApi, cropApi } from '../../api/services';
import AppLayout from '../../components/layout/AppLayout';
import StatCard from '../../components/dashboard/StatCard';
import WeatherWidget from '../../components/dashboard/WeatherWidget';
import RecentAdvisories from '../../components/dashboard/RecentAdvisories';
import MyCropsWidget from '../../components/dashboard/MyCropsWidget';
import { useAuth } from '../../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: advisoriesPage } = useFetch(() => advisoryApi.list({ page: 0, size: 1 }));
  const { data: allCrops } = useFetch(() => cropApi.getAll());
  const { data: myCrops } = useFetch(() =>
    user?.role === 'FARMER' ? cropApi.getMyCrops() : Promise.resolve({ data: [] }),
  );

  const totalAdvisories = advisoriesPage?.totalElements ?? '…';
  const totalCrops = allCrops?.length ?? '…';
  const activeMyCrops = myCrops?.filter((c) => c.status === 'GROWING')?.length ?? 0;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <AppLayout
      title={`${greeting()}, ${user?.fullName?.split(' ')[0]} 👋`}
      subtitle="Here's what's happening on your farm today"
    >
      {/* Stats row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard icon="📋" label="Total Advisories" value={totalAdvisories} color="sky" />
        <StatCard icon="🌾" label="Crop Catalogue" value={totalCrops} color="forest" />
        {user?.role === 'FARMER' && (
          <StatCard
            icon="🌱"
            label="Active Crops"
            value={activeMyCrops}
            color="amber"
            sub="Currently growing"
          />
        )}
        <StatCard icon="🏪" label="Markets Tracked" value="50+" color="earth" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left column — 2/3 */}
        <div className="xl:col-span-2 space-y-6">
          <RecentAdvisories />
          {user?.role === 'FARMER' && <MyCropsWidget />}
        </div>

        {/* Right column — 1/3 */}
        <div className="space-y-6">
          <WeatherWidget />

          {/* Season banner */}
          <div className="bg-gradient-to-br from-amber-500 to-earth-600 rounded-2xl p-5 text-white">
            <p className="font-body text-white/70 text-xs uppercase tracking-wide mb-1">
              Current Season
            </p>
            <p className="font-display text-2xl font-semibold">
              {(() => {
                const m = new Date().getMonth() + 1;
                if (m >= 6 && m <= 10) return '🌧️ Kharif';
                if (m >= 11 || m <= 2) return '❄️ Rabi';
                return '☀️ Zaid';
              })()}
            </p>
            <p className="font-body text-white/70 text-xs mt-2">
              {(() => {
                const m = new Date().getMonth() + 1;
                if (m >= 6 && m <= 10) return 'Monsoon crops — Rice, Maize, Cotton, Soybean';
                if (m >= 11 || m <= 2) return 'Winter crops — Wheat, Mustard, Gram';
                return 'Summer crops — Vegetables, Watermelon, Groundnut';
              })()}
            </p>
          </div>

          {/* Quick links */}
          <div className="bg-white rounded-2xl border border-earth-100 shadow-sm p-5">
            <p className="font-display text-base text-earth-900 mb-3">Quick Actions</p>
            <div className="space-y-2">
              {[
                { href: '/advisories', icon: '📋', label: 'Browse Advisories' },
                { href: '/market-prices', icon: '📈', label: 'Check Mandi Prices' },
                { href: '/weather', icon: '🌤️', label: 'View Weather' },
                ...(user?.role === 'FARMER'
                  ? [{ href: '/my-crops', icon: '🌱', label: 'Manage My Crops' }]
                  : []),
              ].map(({ href, icon, label }) => (
                <a
                  key={href}
                  href={href}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-earth-50 transition-colors group"
                >
                  <span className="text-lg">{icon}</span>
                  <span className="font-body text-sm text-earth-700 group-hover:text-earth-900">
                    {label}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
