import { useState } from 'react';
import { weatherApi } from '../../api/services';
import { Thermometer, Droplets, Wind, Search } from 'lucide-react';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';

const conditionIcon = (c) =>
  ({
    SUNNY: '☀️',
    RAINY: '🌧️',
    PARTLY_CLOUDY: '⛅',
    CLOUDY: '☁️',
    CLEAR: '🌤️',
    THUNDERSTORM: '⛈️',
    DRIZZLE: '🌦️',
    SNOW: '❄️',
  })[c?.toUpperCase()] || '🌡️';

export default function WeatherWidget() {
  const [district, setDistrict] = useState('Hyderabad');
  const [state, setState] = useState('Telangana');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchWeather = async () => {
    if (!district || !state) return;
    setLoading(true);
    try {
      const { data } = await weatherApi.getWeather(district, state);
      setWeather(data);
    } catch {
      toast.error('Could not fetch weather data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-sky-600 to-forest-700 rounded-2xl p-5 text-white">
      <p className="font-display text-base font-semibold mb-3">Weather</p>

      <div className="flex gap-2 mb-4">
        <input
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          placeholder="District"
          className="flex-1 px-3 py-1.5 rounded-lg bg-white/20 placeholder:text-white/60 text-white text-xs font-body border border-white/20 focus:outline-none focus:border-white/50"
        />
        <input
          value={state}
          onChange={(e) => setState(e.target.value)}
          placeholder="State"
          className="flex-1 px-3 py-1.5 rounded-lg bg-white/20 placeholder:text-white/60 text-white text-xs font-body border border-white/20 focus:outline-none focus:border-white/50"
        />
        <button
          onClick={fetchWeather}
          disabled={loading}
          className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin block" />
          ) : (
            <Search size={14} />
          )}
        </button>
      </div>

      {weather ? (
        <div className="animate-fade-in">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-4xl">{conditionIcon(weather.weatherCondition)}</span>
            <div>
              <p className="font-display text-3xl font-semibold leading-none">
                {weather.temperatureCelsius}°C
              </p>
              <p className="font-body text-white/70 text-xs">{weather.location}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white/10 rounded-xl p-2 text-center">
              <Droplets size={14} className="mx-auto mb-1 text-sky-200" />
              <p className="font-mono text-sm font-medium">{weather.humidityPercent}%</p>
              <p className="font-body text-white/60 text-xs">Humidity</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2 text-center">
              <Thermometer size={14} className="mx-auto mb-1 text-amber-200" />
              <p className="font-mono text-sm font-medium">{weather.rainfallMm}mm</p>
              <p className="font-body text-white/60 text-xs">Rainfall</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2 text-center">
              <Wind size={14} className="mx-auto mb-1 text-forest-200" />
              <p className="font-mono text-sm font-medium">{weather.windSpeedKmh}km/h</p>
              <p className="font-body text-white/60 text-xs">Wind</p>
            </div>
          </div>
          <div className="mt-3 p-2 bg-white/10 rounded-xl">
            <p className="font-body text-white/80 text-xs leading-relaxed">
              {weather.forecastSummary}
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-6 text-white/50">
          <p className="font-body text-sm">Enter location and search</p>
        </div>
      )}
    </div>
  );
}
