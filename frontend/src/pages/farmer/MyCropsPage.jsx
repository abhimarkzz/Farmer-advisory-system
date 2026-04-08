import { useState } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { cropApi } from '../../api/services';
import { useFetch } from '../../hooks/useFetch';
import { StatusBadge } from '../../components/common/Badges';
import { formatDate } from '../../utils/helpers';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit2 } from 'lucide-react';

const STATUSES = ['GROWING', 'HARVESTED', 'FAILED', 'ABANDONED'];
const SOILS = ['LOAMY', 'SANDY', 'CLAY', 'BLACK', 'RED', 'SILT'];

function CropForm({ allCrops, initial, onSave, onCancel, loading }) {
  const [f, setF] = useState(
    initial || {
      cropId: '',
      sowingDate: '',
      expectedHarvestDate: '',
      landAreaAcres: '',
      district: '',
      state: '',
      soilType: '',
      notes: '',
      status: 'GROWING',
    },
  );
  const h = (e) => setF((p) => ({ ...p, [e.target.name]: e.target.value }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">Crop *</label>
          <select name="cropId" value={f.cropId} onChange={h} required className="input-field">
            <option value="">Select crop…</option>
            {allCrops?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Sowing Date *
          </label>
          <input
            type="date"
            name="sowingDate"
            value={f.sowingDate}
            onChange={h}
            required
            className="input-field"
          />
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Expected Harvest
          </label>
          <input
            type="date"
            name="expectedHarvestDate"
            value={f.expectedHarvestDate}
            onChange={h}
            className="input-field"
          />
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Land Area (acres) *
          </label>
          <input
            type="number"
            name="landAreaAcres"
            value={f.landAreaAcres}
            onChange={h}
            min="0.01"
            step="0.01"
            required
            className="input-field"
          />
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            Soil Type
          </label>
          <select name="soilType" value={f.soilType} onChange={h} className="input-field">
            <option value="">Select…</option>
            {SOILS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">
            District *
          </label>
          <input
            name="district"
            value={f.district}
            onChange={h}
            required
            placeholder="e.g. Warangal"
            className="input-field"
          />
        </div>
        <div>
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">State *</label>
          <input
            name="state"
            value={f.state}
            onChange={h}
            required
            placeholder="e.g. Telangana"
            className="input-field"
          />
        </div>
        {initial && (
          <div className="col-span-2">
            <label className="block font-body text-xs font-medium text-earth-600 mb-1">
              Status
            </label>
            <select name="status" value={f.status} onChange={h} className="input-field">
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="col-span-2">
          <label className="block font-body text-xs font-medium text-earth-600 mb-1">Notes</label>
          <textarea
            name="notes"
            value={f.notes}
            onChange={h}
            rows={2}
            className="input-field resize-none"
            placeholder="Any notes…"
          />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button onClick={onCancel} className="btn-secondary flex-1">
          Cancel
        </button>
        <button
          onClick={() => onSave(f)}
          disabled={loading}
          className="flex-1 py-3 px-6 rounded-xl bg-forest-600 text-white font-body font-medium text-sm hover:bg-forest-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  );
}

export default function MyCropsPage() {
  const { data: myCrops, loading, setData } = useFetch(() => cropApi.getMyCrops());
  const { data: allCrops } = useFetch(() => cropApi.getAll());
  const [modal, setModal] = useState(null); // 'add' | { edit: crop }
  const [saving, setSaving] = useState(false);

  const handleAdd = async (form) => {
    setSaving(true);
    try {
      const { data } = await cropApi.addMyCrop({
        ...form,
        cropId: +form.cropId,
        landAreaAcres: +form.landAreaAcres,
      });
      setData((prev) => [data, ...(prev || [])]);
      setModal(null);
      toast.success('Crop added!');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to add crop');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (form) => {
    setSaving(true);
    try {
      const { data } = await cropApi.updateMyCrop(modal.edit.id, {
        ...form,
        cropId: +form.cropId,
        landAreaAcres: +form.landAreaAcres,
      });
      setData((prev) => prev.map((c) => (c.id === data.id ? data : c)));
      setModal(null);
      toast.success('Updated!');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this crop?')) return;
    try {
      await cropApi.removeMyCrop(id);
      setData((prev) => prev.filter((c) => c.id !== id));
      toast.success('Removed');
    } catch {
      toast.error('Failed to remove');
    }
  };

  return (
    <AppLayout title="My Crops" subtitle="Track the crops you are currently growing">
      <div className="flex justify-end mb-5">
        <button
          onClick={() => setModal('add')}
          className="flex items-center gap-2 px-4 py-2 bg-forest-600 text-white rounded-xl text-sm font-body font-medium hover:bg-forest-700 transition-colors"
        >
          <Plus size={15} /> Add Crop
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : !myCrops?.length ? (
        <EmptyState
          icon="🌱"
          title="No crops yet"
          description="Add your first crop to start tracking and get personalized advisories."
          action={
            <button
              onClick={() => setModal('add')}
              className="flex items-center gap-2 px-4 py-2 bg-forest-600 text-white rounded-xl text-sm font-body font-medium"
            >
              <Plus size={15} /> Add Crop
            </button>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {myCrops.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-earth-100 shadow-sm p-5 card-hover"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🌾</span>
                  <div>
                    <p className="font-body font-medium text-earth-900">{c.cropName}</p>
                    <p className="font-body text-xs text-earth-400">{c.season}</p>
                  </div>
                </div>
                <StatusBadge status={c.status} />
              </div>
              <div className="space-y-1.5 mb-4">
                <p className="font-body text-xs text-earth-500">
                  📍 {c.district}, {c.state}
                </p>
                <p className="font-body text-xs text-earth-500">
                  📅 Sown: {formatDate(c.sowingDate)}
                </p>
                {c.expectedHarvestDate && (
                  <p className="font-body text-xs text-earth-500">
                    🌾 Harvest: {formatDate(c.expectedHarvestDate)}
                  </p>
                )}
                <p className="font-body text-xs text-earth-500">📐 {c.landAreaAcres} acres</p>
                {c.soilType && (
                  <p className="font-body text-xs text-earth-500">🪨 {c.soilType} soil</p>
                )}
              </div>
              {c.notes && (
                <p className="font-body text-xs text-earth-400 italic mb-3 line-clamp-2">
                  {c.notes}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => setModal({ edit: c })}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-body text-earth-600 border border-earth-200 rounded-lg hover:bg-earth-50 transition-colors"
                >
                  <Edit2 size={12} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-body text-red-500 border border-red-100 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={12} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!modal}
        onClose={() => setModal(null)}
        title={modal?.edit ? 'Edit Crop' : 'Add Crop'}
        size="md"
      >
        <CropForm
          allCrops={allCrops}
          initial={
            modal?.edit
              ? {
                  cropId: String(modal.edit.cropId),
                  sowingDate: modal.edit.sowingDate,
                  expectedHarvestDate: modal.edit.expectedHarvestDate || '',
                  landAreaAcres: String(modal.edit.landAreaAcres),
                  district: modal.edit.district,
                  state: modal.edit.state,
                  soilType: modal.edit.soilType || '',
                  notes: modal.edit.notes || '',
                  status: modal.edit.status,
                }
              : undefined
          }
          onSave={modal?.edit ? handleEdit : handleAdd}
          onCancel={() => setModal(null)}
          loading={saving}
        />
      </Modal>
    </AppLayout>
  );
}
