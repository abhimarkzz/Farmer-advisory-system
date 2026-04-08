import { formatCurrency, trendIcon, trendColor } from '../../utils/helpers';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const TrendIconComp = ({ trend }) => {
  if (trend === 'RISING') return <TrendingUp size={14} className="text-forest-500" />;
  if (trend === 'FALLING') return <TrendingDown size={14} className="text-red-500" />;
  return <Minus size={14} className="text-earth-400" />;
};

const trendBg = {
  RISING: 'bg-forest-50 border-forest-200',
  FALLING: 'bg-red-50 border-red-200',
  STABLE: 'bg-earth-50 border-earth-200',
};

export function MarketPriceCard({ price, onClick, selected }) {
  return (
    <button
      onClick={() => onClick?.(price)}
      className={`w-full text-left bg-white rounded-2xl border shadow-sm card-hover p-4 transition-all ${
        selected
          ? 'border-forest-400 ring-2 ring-forest-200'
          : 'border-earth-100 hover:border-earth-200'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-body font-semibold text-earth-900 text-sm leading-tight">
            {price.marketName}
          </p>
          <p className="font-body text-xs text-earth-400 mt-0.5">
            📍 {price.district}, {price.state}
          </p>
        </div>
        <span
          className={`flex items-center gap-1 text-xs font-body font-medium px-2 py-1 rounded-lg border ${trendBg[price.trend] || trendBg.STABLE}`}
        >
          <TrendIconComp trend={price.trend} />
          {price.trend}
        </span>
      </div>

      <p className="font-display text-2xl text-earth-900 leading-none mb-0.5">
        {formatCurrency(price.modalPricePerQuintal)}
      </p>
      <p className="font-body text-xs text-earth-400 mb-3">modal price / quintal</p>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-earth-50 rounded-xl p-2 text-center">
          <p className="font-mono text-sm font-medium text-earth-700">
            {formatCurrency(price.minPricePerQuintal)}
          </p>
          <p className="font-body text-xs text-earth-400">Min</p>
        </div>
        <div className="bg-earth-50 rounded-xl p-2 text-center">
          <p className="font-mono text-sm font-medium text-earth-700">
            {formatCurrency(price.maxPricePerQuintal)}
          </p>
          <p className="font-body text-xs text-earth-400">Max</p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-2 border-t border-earth-50">
        <span className="font-body text-xs text-earth-400">{price.dataSource}</span>
        <span className="font-body text-xs text-earth-400">{price.priceDate}</span>
      </div>
    </button>
  );
}

// ─── Compact row for table view ───────────────────────────────────────────────
export function MarketPriceRow({ price, onClick, selected }) {
  return (
    <tr
      onClick={() => onClick?.(price)}
      className={`cursor-pointer border-b border-earth-50 hover:bg-earth-50/60 transition-colors ${selected ? 'bg-forest-50' : ''}`}
    >
      <td className="px-4 py-3 font-body text-sm text-earth-800 font-medium">{price.marketName}</td>
      <td className="px-4 py-3 font-body text-xs text-earth-500">
        {price.district}, {price.state}
      </td>
      <td className="px-4 py-3 font-mono text-sm text-earth-900">
        {formatCurrency(price.modalPricePerQuintal)}
      </td>
      <td className="px-4 py-3 font-mono text-xs text-earth-500">
        {formatCurrency(price.minPricePerQuintal)}
      </td>
      <td className="px-4 py-3 font-mono text-xs text-earth-500">
        {formatCurrency(price.maxPricePerQuintal)}
      </td>
      <td className="px-4 py-3">
        <span
          className={`flex items-center gap-1 w-fit text-xs font-body font-medium ${trendColor(price.trend)}`}
        >
          <TrendIconComp trend={price.trend} />
          {trendIcon(price.trend)}
        </span>
      </td>
      <td className="px-4 py-3 font-body text-xs text-earth-400">{price.priceDate}</td>
    </tr>
  );
}
