import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
  Area,
  AreaChart,
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { formatCurrency } from '../../utils/helpers';
import LoadingSpinner from '../common/LoadingSpinner';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-earth-200 rounded-xl shadow-lg p-3 font-body">
      <p className="text-xs text-earth-500 mb-1">
        {label
          ? (() => {
              try {
                return format(parseISO(label), 'dd MMM yyyy');
              } catch {
                return label;
              }
            })()
          : ''}
      </p>
      <p className="text-sm font-semibold text-earth-900">{formatCurrency(payload[0].value)}</p>
      <p className="text-xs text-earth-400">per quintal</p>
    </div>
  );
};

export default function PriceHistoryChart({ history, marketName, loading }) {
  if (loading)
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  if (!history || history.length === 0)
    return (
      <div className="flex items-center justify-center py-12 text-earth-400 font-body text-sm">
        Click a market card to view price history
      </div>
    );

  const avg = history.reduce((s, h) => s + h.modalPricePerQuintal, 0) / history.length;
  const min = Math.min(...history.map((h) => h.minPricePerQuintal));
  const max = Math.max(...history.map((h) => h.maxPricePerQuintal));

  return (
    <div>
      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Average', value: formatCurrency(avg), color: 'text-earth-900' },
          { label: '30d Low', value: formatCurrency(min), color: 'text-forest-600' },
          { label: '30d High', value: formatCurrency(max), color: 'text-amber-600' },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="bg-earth-50 rounded-xl p-3 text-center border border-earth-100"
          >
            <p className={`font-display text-lg font-semibold ${color}`}>{value}</p>
            <p className="font-body text-xs text-earth-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={history} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#276b33" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#276b33" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe0" vertical={false} />
          <XAxis
            dataKey="priceDate"
            tickFormatter={(d) => {
              try {
                return format(parseISO(d), 'dd MMM');
              } catch {
                return d;
              }
            }}
            tick={{ fontSize: 11, fontFamily: 'DM Sans', fill: '#9b8b72' }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={(v) => `₹${(v / 1000).toFixed(1)}k`}
            tick={{ fontSize: 11, fontFamily: 'DM Sans', fill: '#9b8b72' }}
            axisLine={false}
            tickLine={false}
            width={52}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={avg}
            stroke="#d97706"
            strokeDasharray="4 4"
            strokeWidth={1.5}
            label={{
              value: 'avg',
              position: 'insideTopRight',
              fontSize: 10,
              fill: '#d97706',
              fontFamily: 'DM Sans',
            }}
          />
          <Area
            type="monotone"
            dataKey="modalPricePerQuintal"
            stroke="#276b33"
            strokeWidth={2.5}
            fill="url(#priceGradient)"
            dot={false}
            activeDot={{ r: 5, fill: '#276b33', stroke: '#fff', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>

      <p className="font-body text-xs text-earth-400 text-center mt-2">
        30-day modal price history · {marketName}
      </p>
    </div>
  );
}
