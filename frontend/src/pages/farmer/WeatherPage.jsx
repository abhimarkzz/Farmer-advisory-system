import { useState } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { weatherApi } from '../../api/services';
import { Thermometer, Droplets, Wind, Eye, Sun } from 'lucide-react';
import toast from 'react-hot-toast';

const DISTRICTS = [
  ['Hyderabad', 'Telangana'],
  ['Warangal', 'Telangana'],
  ['Nashik', 'Maharashtra'],
  ['Pune', 'Maharashtra'],
  ['Ludhiana', 'Punjab'],
  ['Amritsar', 'Punjab'],
  ['Jaipur', 'Rajasthan'],
  ['Jodhpur', 'Rajasthan'],
  ['Varanasi', 'Uttar Pradesh'],
];

const cIcon = (c) =>
  ({
    SUNNY: '☀️',
    RAINY: '🌧️',
    PARTLY_CLOUDY: '⛅',
    CLOUDY: '☁️',
    CLEAR: '🌤️',
    THUNDERSTORM: '⛈️',
    DRIZZLE: '🌦️',
  })[c?.toUpperCase()] || '🌡️';

export default function WeatherPage() {
  const [district, setDistrict] = useState('Hyderabad');
  const [state, setState] = useState('Telangana');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetch_ = async (d = district, s = state) => {
    setLoading(true);
    try {
      const { data } = await weatherApi.getWeather(d, s);
      setWeather(data);
    } catch {
      toast.error('Could not fetch weather');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Weather" subtitle="Real-time conditions for your district">
      <div className="max-w-2xl">
        {/* Search bar */}
        <div className="bg-white rounded-2xl border border-earth-100 shadow-sm p-4 mb-5">
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block font-body text-xs text-earth-500 mb-1">District</label>
              <input
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="input-field"
                placeholder="e.g. Warangal"
              />
            </div>
            <div className="flex-1">
              <label className="block font-body text-xs text-earth-500 mb-1">State</label>
              <input
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="input-field"
                placeholder="e.g. Telangana"
              />
            </div>
            <div className="pt-5">
              <button
                onClick={() => fetch_()}
                disabled={loading}
                className="px-5 py-3 bg-forest-600 text-white rounded-xl text-sm font-body font-medium hover:bg-forest-700 transition-colors disabled:opacity-50"
              >
                {loading ? '…' : 'Search'}
              </button>
            </div>
          </div>

          {/* Quick picks */}
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-earth-50">
            {DISTRICTS.map(([d, s]) => (
              <button
                key={d}
                onClick={() => {
                  setDistrict(d);
                  setState(s);
                  fetch_(d, s);
                }}
                className="px-2.5 py-1 rounded-lg bg-earth-50 text-earth-600 text-xs font-body hover:bg-earth-100 border border-earth-200 transition-colors"
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Weather card */}
        {weather && (
          <div className="bg-gradient-to-br from-sky-600 to-forest-700 rounded-2xl p-6 text-white animate-fade-in">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="font-body text-white/70 text-sm">{weather.location}</p>
                <div className="flex items-end gap-3 mt-1">
                  <span className="text-6xl">{cIcon(weather.weatherCondition)}</span>
                  <div>
                    <p className="font-display text-5xl font-semibold leading-none">
                      {weather.temperatureCelsius}°
                    </p>
                    <p className="font-body text-white/70 text-sm mt-1">
                      Feels like {weather.feelsLikeCelsius}°C
                    </p>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-sm font-body">
                  {weather.season}
                </span>
                <p className="font-body text-white/60 text-xs mt-2">{weather.dataSource}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  icon: <Droplets size={16} />,
                  label: 'Humidity',
                  value: `${weather.humidityPercent}%`,
                },
                {
                  icon: <Droplets size={16} />,
                  label: 'Rainfall 24h',
                  value: `${weather.rainfallMm}mm`,
                },
                { icon: <Wind size={16} />, label: 'Wind', value: `${weather.windSpeedKmh}km/h` },
                { icon: <Sun size={16} />, label: 'Condition', value: weather.weatherCondition },
              ].map(({ icon, label, value }) => (
                <div key={label} className="bg-white/10 rounded-xl p-3 text-center">
                  <div className="flex justify-center text-white/70 mb-1">{icon}</div>
                  <p className="font-mono text-sm font-medium">{value}</p>
                  <p className="font-body text-white/60 text-xs">{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-white/10 rounded-xl">
              <p className="font-body text-xs text-white/80 font-medium mb-1">Forecast Summary</p>
              <p className="font-body text-sm text-white/70 leading-relaxed">
                {weather.forecastSummary}
              </p>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
