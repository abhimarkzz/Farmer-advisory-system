import { useState } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { cropApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import { cropSeasonLabel } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, Search } from 'lucide-react';

const SEASONS = ['', 'KHARIF', 'RABI', 'ZAID', 'PERENNIAL'];
const CROP_TYPES = [
  '',
  'CEREAL',
  'PULSE',
  'OILSEED',
  'VEGETABLE',
  'FRUIT',
  'SPICE',
  'CASH_CROP',
  'FODDER',
];
const SOILS = ['LOAMY', 'SANDY', 'CLAY', 'BLACK', 'RED', 'SILT'];

function CropForm({ initial, onSave, onCancel, saving }) {
  const [f, setF] = useState(
    initial || {
      name: '',
      localName: '',
      season: 'KHARIF',
      cropType: 'CEREAL',
      description: '',
      minTemperature: '',
      maxTemperature: '',
      minRainfall: '',
      maxRainfall: '',
      suitableSoilTypes: 'LOAMY',
      durationDays: '',
      statesGrown: '',
    },
  );
  const h = (e) => setF((p) => ({ ...p, [e.target.name]: e.target.value }));
  return (
    <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">Name *</label>
          <input
            name="name"
            value={f.name}
            onChange={h}
            required
            className="input-field"
            placeholder="Wheat"
          />
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Local Name
          </label>
          <input
            name="localName"
            value={f.localName}
            onChange={h}
            className="input-field"
            placeholder="Gehun"
          />
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Season *
          </label>
          <select name="season" value={f.season} onChange={h} className="input-field">
            {SEASONS.filter(Boolean).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Crop Type *
          </label>
          <select name="cropType" value={f.cropType} onChange={h} className="input-field">
            {CROP_TYPES.filter(Boolean).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Min Temp (°C) *
          </label>
          <input
            type="number"
            name="minTemperature"
            value={f.minTemperature}
            onChange={h}
            required
            className="input-field"
          />
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Max Temp (°C) *
          </label>
          <input
            type="number"
            name="maxTemperature"
            value={f.maxTemperature}
            onChange={h}
            required
            className="input-field"
          />
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Min Rainfall (mm)
          </label>
          <input
            type="number"
            name="minRainfall"
            value={f.minRainfall}
            onChange={h}
            className="input-field"
          />
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Max Rainfall (mm)
          </label>
          <input
            type="number"
            name="maxRainfall"
            value={f.maxRainfall}
            onChange={h}
            className="input-field"
          />
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Duration (days) *
          </label>
          <input
            type="number"
            name="durationDays"
            value={f.durationDays}
            onChange={h}
            required
            className="input-field"
          />
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Suitable Soils *
          </label>
          <input
            name="suitableSoilTypes"
            value={f.suitableSoilTypes}
            onChange={h}
            className="input-field"
            placeholder="LOAMY,SANDY"
          />
        </div>
        <div className="col-span-2">
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            States Grown
          </label>
          <input
            name="statesGrown"
            value={f.statesGrown}
            onChange={h}
            className="input-field"
            placeholder="Punjab,Haryana,UP"
          />
        </div>
        <div className="col-span-2">
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={f.description}
            onChange={h}
            rows={2}
            className="input-field resize-none"
          />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button onClick={onCancel} className="btn-secondary flex-1">
          Cancel
        </button>
        <button
          onClick={() => onSave(f)}
          disabled={saving}
          className="flex-1 py-3 px-6 rounded-xl bg-forest-600 text-white font-body font-medium text-sm hover:bg-forest-700 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save Crop'}
        </button>
      </div>
    </div>
  );
}

export default function CropCataloguePage() {
  const { user } = useAuth();
  const { data: crops, loading, setData } = useFetch(() => cropApi.getAll());
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);

  const canManage = user?.role === 'ADMIN' || user?.role === 'EXPERT';
  const filtered = (crops || []).filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  const handleSave = async (f) => {
    setSaving(true);
    const payload = {
      ...f,
      minTemperature: +f.minTemperature,
      maxTemperature: +f.maxTemperature,
      minRainfall: +f.minRainfall,
      maxRainfall: +f.maxRainfall,
      durationDays: +f.durationDays,
    };
    try {
      if (modal?.edit) {
        const { data } = await cropApi.update(modal.edit.id, payload);
        setData((prev) => prev.map((c) => (c.id === data.id ? data : c)));
        toast.success('Updated!');
      } else {
        const { data } = await cropApi.create(payload);
        setData((prev) => [data, ...(prev || [])]);
        toast.success('Crop added!');
      }
      setModal(null);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const seasonColor = {
    KHARIF: 'bg-sky-100 text-sky-700',
    RABI: 'bg-amber-100 text-amber-700',
    ZAID: 'bg-orange-100 text-orange-700',
    PERENNIAL: 'bg-forest-100 text-forest-700',
  };

  return (
    <AppLayout title="Crop Catalogue" subtitle="All crops with growing conditions">
      <div className="flex items-center justify-between mb-5 gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-earth-300" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crops…"
            className="input-field pl-9"
          />
        </div>
        {canManage && (
          <button
            onClick={() => setModal('add')}
            className="flex items-center gap-2 px-4 py-2 bg-forest-600 text-white rounded-xl text-sm font-body font-medium hover:bg-forest-700 transition-colors"
          >
            <Plus size={15} /> Add Crop
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon="🌾" title="No crops found" />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-earth-100 shadow-sm p-5 card-hover"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-body font-semibold text-earth-900">{c.name}</p>
                  {c.localName && <p className="font-body text-xs text-earth-400">{c.localName}</p>}
                </div>
                <span
                  className={`text-xs font-body font-medium px-2 py-0.5 rounded-full ${seasonColor[c.season] || 'bg-gray-100 text-gray-600'}`}
                >
                  {c.season}
                </span>
              </div>
              <p className="font-body text-xs text-earth-500 line-clamp-2 mb-3">
                {c.description || 'No description'}
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs font-body text-earth-500">
                <span>
                  🌡️ {c.minTemperature}–{c.maxTemperature}°C
                </span>
                <span>
                  💧 {c.minRainfall}–{c.maxRainfall}mm
                </span>
                <span>📅 {c.durationDays} days</span>
                <span>🪨 {c.suitableSoilTypes}</span>
              </div>
              {canManage && (
                <button
                  onClick={() => setModal({ edit: c })}
                  className="mt-3 w-full py-1.5 text-xs font-body text-earth-500 border border-earth-200 rounded-lg hover:bg-earth-50 transition-colors"
                >
                  Edit
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!modal}
        onClose={() => setModal(null)}
        title={modal?.edit ? 'Edit Crop' : 'Add Crop'}
        size="lg"
      >
        <CropForm
          initial={modal?.edit}
          onSave={handleSave}
          onCancel={() => setModal(null)}
          saving={saving}
        />
      </Modal>
    </AppLayout>
  );
}
