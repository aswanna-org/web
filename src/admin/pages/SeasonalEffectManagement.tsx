import { useCallback, useEffect, useState } from 'react';
import {
  Sparkles,
  Plus,
  RefreshCw,
  Edit,
  Trash2,
  Power,
  CheckCircle,
  AlertCircle,
  Smartphone,
} from 'lucide-react';
import AgroLoader from '../../components/common/AgroLoader';
import { useConfirm } from '../components/ConfirmDialog';
import SeasonalEffectFormModal from '../components/seasonalEffects/SeasonalEffectFormModal';
import {
  seasonalEffectService,
  type SeasonalEffectConfig,
  type SeasonalEffectPayload,
} from '../../services/seasonalEffect.service';

const thCls =
  'px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200';
const actionBtnBase = 'p-1 hover:bg-gray-100 rounded transition-colors cursor-pointer';

function formatShortDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-CA');
}

export default function SeasonalEffectManagement() {
  const { confirm } = useConfirm();
  const [presets, setPresets] = useState<SeasonalEffectConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SeasonalEffectConfig | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const fetchPresets = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await seasonalEffectService.getAll();
      setPresets(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load seasonal effects.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    seasonalEffectService
      .getAll()
      .then((data) => {
        if (active) setPresets(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : 'Failed to load seasonal effects.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const openCreateModal = () => {
    setEditingItem(null);
    setModalError('');
    setIsModalOpen(true);
  };

  const openEditModal = (preset: SeasonalEffectConfig) => {
    setEditingItem(preset);
    setModalError('');
    setIsModalOpen(true);
  };

  const handleSave = async (payload: SeasonalEffectPayload) => {
    setIsSubmitting(true);
    setModalError('');
    try {
      if (editingItem?.id) {
        await seasonalEffectService.update(editingItem.id, payload);
        showSuccess('Seasonal effect preset updated.');
      } else {
        await seasonalEffectService.create(payload);
        showSuccess('Seasonal effect preset created.');
      }
      setIsModalOpen(false);
      await fetchPresets();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Failed to save seasonal effect preset.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (preset: SeasonalEffectConfig) => {
    if (!preset.id) return;
    setTogglingId(preset.id);
    setErrorMsg('');
    try {
      if (preset.isActive) {
        await seasonalEffectService.update(preset.id, { isActive: false });
        showSuccess(`Deactivated "${preset.name}".`);
      } else {
        await seasonalEffectService.activate(preset.id);
        showSuccess(`Activated "${preset.name}".`);
      }
      await fetchPresets();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to toggle preset status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (preset: SeasonalEffectConfig) => {
    if (!preset.id) return;
    const confirmed = await confirm({
      title: 'Delete Seasonal Effect',
      subtitle: 'සෘතුමය ප්‍රයෝගය ඉවත් කිරීම',
      message: `Are you sure you want to delete "${preset.name}"? This action cannot be undone.`,
      confirmText: 'Delete',
    });
    if (!confirmed) return;

    setErrorMsg('');
    try {
      await seasonalEffectService.remove(preset.id);
      showSuccess(`Deleted "${preset.name}".`);
      await fetchPresets();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete preset.');
    }
  };

  const activePreset = presets.find((p) => p.isActive);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
            <Sparkles size={20} />
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-900">Seasonal Effects Manager</h1>
            <p className="text-xs text-gray-500">
              {activePreset
                ? `Active on public site: ${activePreset.name} (${activePreset.effectType})`
                : 'No seasonal effect is currently active on the public site.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchPresets}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
          >
            <Plus size={15} />
            New Effect Preset
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          <CheckCircle size={15} className="shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          <AlertCircle size={15} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Table Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="py-14 flex justify-center">
            <AgroLoader message="Loading seasonal effect presets..." />
          </div>
        ) : presets.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <AgroLoader message="" className="scale-90" />
            <h3 className="text-sm font-bold text-gray-900">No Seasonal Effect Presets</h3>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              Create your first preset (snow, petals, confetti, leaves, or custom emoji) to decorate the public website.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs text-gray-700">
              <thead>
                <tr>
                  <th className={thCls}>Preset Name</th>
                  <th className={thCls}>Effect Type</th>
                  <th className={thCls}>Config</th>
                  <th className={thCls}>Schedule</th>
                  <th className={thCls}>Status</th>
                  <th className={`${thCls} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {presets.map((preset) => {
                  const isBusy = togglingId === preset.id;
                  const colors = Array.isArray(preset.colors) ? preset.colors : [];
                  return (
                    <tr key={preset.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-3 py-1.5 max-w-[220px]">
                        <div className="font-semibold text-gray-900 truncate text-xs">
                          {preset.name}
                        </div>
                        {preset.customValue && (
                          <div className="text-[10px] text-gray-400 font-mono truncate">
                            {preset.customValue}
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-1.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] font-semibold text-gray-700">
                            {preset.effectType}
                          </span>
                          <div className="flex items-center -space-x-1">
                            {colors.slice(0, 4).map((c, idx) => (
                              <span
                                key={`${c}-${idx}`}
                                className="w-3 h-3 rounded-full border border-white shadow-2xs"
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-1.5 whitespace-nowrap text-[11px] text-gray-600">
                        <span>{preset.particleCount ?? 80} pcs</span>
                        <span className="text-gray-300 mx-1">·</span>
                        <span>{preset.speed ?? 1.5}x</span>
                        <span className="text-gray-300 mx-1">·</span>
                        <span>{Math.round((preset.opacity ?? 0.8) * 100)}%</span>
                        {preset.enableOnMobile && (
                          <span
                            className="inline-flex items-center ml-1.5 text-emerald-600"
                            title="Enabled on mobile"
                          >
                            <Smartphone size={11} />
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-1.5 whitespace-nowrap text-[11px] text-gray-500 font-mono">
                        {preset.startDate || preset.endDate
                          ? `${formatShortDate(preset.startDate)} → ${formatShortDate(preset.endDate)}`
                          : 'Always'}
                      </td>

                      <td className="px-3 py-1.5 whitespace-nowrap">
                        {preset.isActive ? (
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-gray-100 text-gray-600">
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-1.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(preset)}
                            disabled={isBusy}
                            title={preset.isActive ? 'Deactivate' : 'Activate'}
                            className={`${actionBtnBase} ${
                              preset.isActive
                                ? 'text-emerald-600 hover:bg-emerald-50'
                                : 'text-gray-500 hover:text-emerald-600'
                            }`}
                          >
                            <Power size={14} className={isBusy ? 'animate-pulse' : ''} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(preset)}
                            title="Edit preset"
                            className={`${actionBtnBase} text-gray-500 hover:text-blue-600`}
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(preset)}
                            title="Delete preset"
                            className={`${actionBtnBase} text-gray-500 hover:text-red-600`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <SeasonalEffectFormModal
          key={editingItem?.id ?? 'new'}
          isOpen={isModalOpen}
          editingItem={editingItem}
          isSubmitting={isSubmitting}
          errorMsg={modalError}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSave}
        />
      )}
    </div>
  );
}
