import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import { advisoryApi, cropApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const TYPES = [
  'PEST_DISEASE',
  'WEATHER_ALERT',
  'SOWING_RECOMMENDATION',
  'IRRIGATION',
  'FERTILIZER',
  'HARVEST',
  'MARKET',
  'GENERAL',
];
const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const SEASONS = ['KHARIF', 'RABI', 'ZAID'];
const SOILS = ['LOAMY', 'SANDY', 'CLAY', 'BLACK', 'RED'];

export default function CreateAdvisoryPage() {
  const navigate = useNavigate();
  const { data: crops } = useFetch(() => cropApi.getAll());
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    advisoryType: 'GENERAL',
    severity: 'LOW',
    cropId: '',
    targetRegion: '',
    targetSeason: '',
    targetSoilType: '',
    published: true,
  });
  const h = (e) =>
    setForm((p) => ({
      ...p,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, cropId: form.cropId ? +form.cropId : undefined };
      await advisoryApi.create(payload);
      toast.success('Advisory published!');
      navigate('/advisories');
    } catch (err) {
      const errs = err.response?.data?.validationErrors;
      if (errs) Object.values(errs).forEach((m) => toast.error(m));
      else toast.error(err.response?.data?.message || 'Failed to create');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout title="New Advisory" subtitle="Post guidance for farmers">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-body text-earth-500 hover:text-earth-800 mb-5 transition-colors"
      >
        <ArrowLeft size={15} /> Back
      </button>

      <div className="max-w-2xl">
        <form
          onSubmit={submit}
          className="bg-white rounded-2xl border border-earth-100 shadow-sm p-6 space-y-4"
        >
          <div>
            <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
              Title *
            </label>
            <input
              name="title"
              value={form.title}
              onChange={h}
              required
              maxLength={200}
              className="input-field"
              placeholder="e.g. Heavy Rainfall Alert — Nashik District"
            />
          </div>

          <div>
            <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
              Content *
            </label>
            <textarea
              name="content"
              value={form.content}
              onChange={h}
              required
              rows={5}
              className="input-field resize-none"
              placeholder="Provide detailed advisory content, recommendations, and action items for farmers…"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
                Advisory Type *
              </label>
              <select
                name="advisoryType"
                value={form.advisoryType}
                onChange={h}
                className="input-field"
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
                Severity
              </label>
              <select name="severity" value={form.severity} onChange={h} className="input-field">
                {SEVERITIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
                Crop (optional)
              </label>
              <select name="cropId" value={form.cropId} onChange={h} className="input-field">
                <option value="">All crops</option>
                {crops?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
                Target Season
              </label>
              <select
                name="targetSeason"
                value={form.targetSeason}
                onChange={h}
                className="input-field"
              >
                <option value="">All seasons</option>
                {SEASONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
                Target Region
              </label>
              <input
                name="targetRegion"
                value={form.targetRegion}
                onChange={h}
                className="input-field"
                placeholder="e.g. Maharashtra"
              />
            </div>
            <div>
              <label className="block font-body text-xs font-medium text-earth-600 mb-1.5">
                Target Soil Type
              </label>
              <select
                name="targetSoilType"
                value={form.targetSoilType}
                onChange={h}
                className="input-field"
              >
                <option value="">All soil types</option>
                {SOILS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="published"
              name="published"
              checked={form.published}
              onChange={h}
              className="w-4 h-4 text-forest-600 rounded border-earth-300 focus:ring-forest-400"
            />
            <label htmlFor="published" className="font-body text-sm text-earth-700">
              Publish immediately
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary px-6">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 bg-forest-600 text-white rounded-xl font-body font-medium text-sm hover:bg-forest-700 transition-colors disabled:opacity-50"
            >
              {saving ? 'Publishing…' : 'Publish Advisory'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
