import { format, formatDistanceToNow, parseISO } from 'date-fns';

export const formatDate = (d) => {
  if (!d) return '—';
  try {
    return format(parseISO(d), 'dd MMM yyyy');
  } catch {
    return d;
  }
};

export const formatDateTime = (d) => {
  if (!d) return '—';
  try {
    return format(parseISO(d), 'dd MMM yyyy, hh:mm a');
  } catch {
    return d;
  }
};

export const timeAgo = (d) => {
  if (!d) return '—';
  try {
    return formatDistanceToNow(parseISO(d), { addSuffix: true });
  } catch {
    return d;
  }
};

export const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);

export const severityColor = (s) =>
  ({
    LOW: 'severity-low',
    MEDIUM: 'severity-medium',
    HIGH: 'severity-high',
    CRITICAL: 'severity-critical',
  })[s] || 'severity-low';

export const trendIcon = (t) => ({ RISING: '↑', FALLING: '↓', STABLE: '→' })[t] || '→';
export const trendColor = (t) =>
  ({ RISING: 'trend-rising', FALLING: 'trend-falling', STABLE: 'trend-stable' })[t] || '';

export const roleColor = (r) =>
  ({
    FARMER: 'bg-sky-100 text-sky-700',
    EXPERT: 'bg-forest-100 text-forest-700',
    ADMIN: 'bg-earth-100 text-earth-700',
  })[r] || '';

export const cropSeasonLabel = (s) =>
  ({
    KHARIF: 'Kharif (Jun–Nov)',
    RABI: 'Rabi (Nov–Apr)',
    ZAID: 'Zaid (Mar–Jun)',
    PERENNIAL: 'Perennial',
  })[s] || s;

export const advisoryTypeLabel = (t) =>
  ({
    PEST_DISEASE: 'Pest & Disease',
    WEATHER_ALERT: 'Weather Alert',
    SOWING_RECOMMENDATION: 'Sowing',
    IRRIGATION: 'Irrigation',
    FERTILIZER: 'Fertilizer',
    HARVEST: 'Harvest',
    MARKET: 'Market',
    GENERAL: 'General',
  })[t] || t;

export const advisoryTypeIcon = (t) =>
  ({
    PEST_DISEASE: '🐛',
    WEATHER_ALERT: '⛈️',
    SOWING_RECOMMENDATION: '🌱',
    IRRIGATION: '💧',
    FERTILIZER: '🧪',
    HARVEST: '🌾',
    MARKET: '📈',
    GENERAL: '📋',
  })[t] || '📋';
