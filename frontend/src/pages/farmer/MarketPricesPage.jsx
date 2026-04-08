import { useState } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { marketApi, cropApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import { MarketPriceCard, MarketPriceRow } from '../../components/market/MarketPriceCard';
import PriceHistoryChart from '../../components/market/PriceHistoryChart';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { LayoutGrid, Table2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MarketPricesPage() {
  const { data: crops } = useFetch(() => cropApi.getAll());
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [selectedMarket, setSelectedMarket] = useState(null);
  const [todayPrices, setTodayPrices] = useState(null);
  const [history, setHistory] = useState(null);
  const [histLoading, setHistLoading] = useState(false);
  const [priceLoading, setPriceLoading] = useState(false);
  const [view, setView] = useState('grid');

  const fetchPrices = async (cropId) => {
    setPriceLoading(true);
    setTodayPrices(null);
    setHistory(null);
    setSelectedMarket(null);
    try {
      const { data } = await marketApi.todayByCrop(cropId);
      setTodayPrices(data);
      setSelectedCrop(cropId);
    } catch {
      toast.error("Couldn't fetch prices");
    } finally {
      setPriceLoading(false);
    }
  };

  const fetchHistory = async (price) => {
    setSelectedMarket(price.marketName);
    setHistLoading(true);
    try {
      const { data } = await marketApi.history(selectedCrop, price.marketName);
      setHistory([...data].reverse());
    } catch {
      toast.error("Couldn't fetch history");
    } finally {
      setHistLoading(false);
    }
  };

  const selectedCropName = crops?.find((c) => c.id === selectedCrop)?.name;

  return (
    <AppLayout title="Market Prices" subtitle="Live mandi prices from major Indian markets">
      <div className="bg-white rounded-2xl border border-earth-100 shadow-sm p-5 mb-5">
        <p className="font-body text-xs font-semibold text-earth-500 uppercase tracking-wide mb-3">
          Select Crop
        </p>
        <div className="flex flex-wrap gap-2">
          {crops?.map((c) => (
            <button
              key={c.id}
              onClick={() => fetchPrices(c.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-body font-medium border transition-all ${
                selectedCrop === c.id
                  ? 'bg-forest-600 text-white border-forest-600 shadow-sm'
                  : 'bg-earth-50 text-earth-600 border-earth-200 hover:bg-earth-100'
              }`}
            >
              🌾 {c.name}
            </button>
          ))}
        </div>
      </div>

      {priceLoading && (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      )}
      {!priceLoading && !todayPrices && (
        <EmptyState
          icon="📊"
          title="Select a crop to begin"
          description="Choose a crop above to view today's mandi prices across major Indian markets."
        />
      )}

      {!priceLoading && todayPrices && (
        <div className="grid xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-display text-base text-earth-900">
                  {selectedCropName} — Today's Prices
                </p>
                <p className="font-body text-xs text-earth-400">
                  {todayPrices.length} markets · Click a market to see history
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchPrices(selectedCrop)}
                  className="p-2 rounded-xl border border-earth-200 text-earth-500 hover:bg-earth-50 transition-colors"
                >
                  <RefreshCw size={14} />
                </button>
                <div className="flex gap-1 bg-earth-100 rounded-xl p-1">
                  <button
                    onClick={() => setView('grid')}
                    className={`p-1.5 rounded-lg transition-colors ${view === 'grid' ? 'bg-white shadow-sm' : 'text-earth-400'}`}
                  >
                    <LayoutGrid size={14} />
                  </button>
                  <button
                    onClick={() => setView('table')}
                    className={`p-1.5 rounded-lg transition-colors ${view === 'table' ? 'bg-white shadow-sm' : 'text-earth-400'}`}
                  >
                    <Table2 size={14} />
                  </button>
                </div>
              </div>
            </div>

            {view === 'grid' ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {todayPrices.map((p) => (
                  <MarketPriceCard
                    key={p.id}
                    price={p}
                    selected={selectedMarket === p.marketName}
                    onClick={fetchHistory}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-earth-100 shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-earth-50 border-b border-earth-100">
                      {['Market', 'Location', 'Modal', 'Min', 'Max', 'Trend', 'Date'].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left font-body text-xs font-semibold text-earth-500 uppercase tracking-wide"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {todayPrices.map((p) => (
                      <MarketPriceRow
                        key={p.id}
                        price={p}
                        selected={selectedMarket === p.marketName}
                        onClick={fetchHistory}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="xl:col-span-1">
            <div className="bg-white rounded-2xl border border-earth-100 shadow-sm p-5 sticky top-20">
              <p className="font-display text-base text-earth-900 mb-1">Price History</p>
              <p className="font-body text-xs text-earth-400 mb-4">
                {selectedMarket || 'Select a market card'}
              </p>
              <PriceHistoryChart
                history={history}
                marketName={selectedMarket}
                loading={histLoading}
              />
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
