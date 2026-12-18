import { useMemo, useState } from 'react';
import { Particles, ParticlesProvider } from '@tsparticles/react';
import {
  X,
  Plus,
  Trash2,
  Loader2,
  Sparkles,
  Smartphone,
  Calendar,
  Eye,
} from 'lucide-react';
import type {
  SeasonalEffectConfig,
  SeasonalEffectPayload,
  SeasonalEffectType,
} from '../../../services/seasonalEffect.service';
import {
  buildParticleOptions,
  initSeasonalParticlesEngine,
} from '../../../utils/seasonalParticles';

interface SeasonalEffectFormModalProps {
  isOpen: boolean;
  editingItem: SeasonalEffectConfig | null;
  isSubmitting: boolean;
  errorMsg: string;
  onClose: () => void;
  onSubmit: (payload: SeasonalEffectPayload) => Promise<void>;
}

const EFFECT_TYPE_OPTIONS: { value: SeasonalEffectType; label: string; defaultColors: string[] }[] = [
  { value: 'NONE', label: 'None (Disabled)', defaultColors: ['#FFFFFF'] },
  { value: 'SNOW', label: 'Snowflakes', defaultColors: ['#FFFFFF', '#E0F2FE'] },
  { value: 'RAIN', label: 'Rain Streaks', defaultColors: ['#93C5FD', '#DBEAFE'] },
  { value: 'PETALS', label: 'Flower Petals', defaultColors: ['#FDA4AF', '#F472B6', '#FBCFE8'] },
  { value: 'LEAVES', label: 'Falling Leaves', defaultColors: ['#22C55E', '#84CC16', '#F59E0B', '#D97706'] },
  { value: 'CONFETTI', label: 'Confetti Celebration', defaultColors: ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#EC4899'] },
  { value: 'SPARKLES', label: 'Twinkling Sparkles', defaultColors: ['#FDE047', '#FEF08A', '#FFFFFF'] },
  { value: 'CUSTOM_EMOJI', label: 'Custom Emoji', defaultColors: ['#FFFFFF'] },
  { value: 'CUSTOM_IMAGE', label: 'Custom Image URL', defaultColors: ['#FFFFFF'] },
];

interface FormState {
  name: string;
  effectType: SeasonalEffectType;
  isActive: boolean;
  particleCount: number;
  speed: number;
  sizeMin: number;
  sizeMax: number;
  opacity: number;
  colors: string[];
  customValue: string;
  enableOnMobile: boolean;
  startDate: string;
  endDate: string;
}

function toDateTimeLocal(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toIsoOrNull(localStr: string): string | null {
  if (!localStr.trim()) return null;
  const d = new Date(localStr);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

const DEFAULT_FORM: FormState = {
  name: '',
  effectType: 'SNOW',
  isActive: false,
  particleCount: 80,
  speed: 1.5,
  sizeMin: 2,
  sizeMax: 8,
  opacity: 0.8,
  colors: ['#FFFFFF', '#E0F2FE'],
  customValue: '',
  enableOnMobile: true,
  startDate: '',
  endDate: '',
};

const inputCls =
  'w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white text-xs placeholder:text-gray-400 transition-all';
const labelCls = 'block text-xs font-semibold text-gray-700 mb-1';

function getInitialFormState(editingItem: SeasonalEffectConfig | null): FormState {
  if (!editingItem) return DEFAULT_FORM;
  return {
    name: editingItem.name || '',
    effectType: editingItem.effectType || 'NONE',
    isActive: Boolean(editingItem.isActive),
    particleCount: editingItem.particleCount ?? 80,
    speed: editingItem.speed ?? 1.5,
    sizeMin: editingItem.sizeMin ?? 2,
    sizeMax: editingItem.sizeMax ?? 8,
    opacity: editingItem.opacity ?? 0.8,
    colors:
      Array.isArray(editingItem.colors) && editingItem.colors.length > 0
        ? editingItem.colors
        : ['#FFFFFF'],
    customValue: editingItem.customValue || '',
    enableOnMobile: editingItem.enableOnMobile ?? true,
    startDate: toDateTimeLocal(editingItem.startDate),
    endDate: toDateTimeLocal(editingItem.endDate),
  };
}

export default function SeasonalEffectFormModal({
  isOpen,
  editingItem,
  isSubmitting,
  errorMsg,
  onClose,
  onSubmit,
}: SeasonalEffectFormModalProps) {
  const [form, setForm] = useState<FormState>(() => getInitialFormState(editingItem));
  const [newColor, setNewColor] = useState('#10B981');
  const [previewDarkBg, setPreviewDarkBg] = useState(true);
  const [localError, setLocalError] = useState('');

  const previewConfig: SeasonalEffectConfig = useMemo(
    () => ({
      effectType: form.effectType,
      isActive: true,
      particleCount: form.particleCount,
      speed: form.speed,
      sizeMin: form.sizeMin,
      sizeMax: Math.max(form.sizeMin, form.sizeMax),
      opacity: form.opacity,
      colors: form.colors,
      customValue: form.customValue,
      enableOnMobile: form.enableOnMobile,
    }),
    [form]
  );

  const previewOptions = useMemo(() => buildParticleOptions(previewConfig), [previewConfig]);

  if (!isOpen) return null;

  const isCustomType = form.effectType === 'CUSTOM_EMOJI' || form.effectType === 'CUSTOM_IMAGE';

  const handleTypeChange = (nextType: SeasonalEffectType) => {
    const preset = EFFECT_TYPE_OPTIONS.find((opt) => opt.value === nextType);
    setForm((prev) => ({
      ...prev,
      effectType: nextType,
      colors: preset ? [...preset.defaultColors] : prev.colors,
      customValue:
        nextType === 'CUSTOM_EMOJI' && !prev.customValue
          ? '🌸, 🌼, 🍀'
          : nextType !== 'CUSTOM_EMOJI' && nextType !== 'CUSTOM_IMAGE'
            ? ''
            : prev.customValue,
    }));
  };

  const handleAddColor = () => {
    const normalized = newColor.trim().toUpperCase();
    if (!normalized || form.colors.includes(normalized) || form.colors.length >= 20) return;
    setForm((prev) => ({ ...prev, colors: [...prev.colors, normalized] }));
  };

  const handleRemoveColor = (idx: number) => {
    if (form.colors.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (!form.name.trim()) {
      setLocalError('Preset name is required.');
      return;
    }
    if (form.sizeMin > form.sizeMax) {
      setLocalError('Minimum size cannot be greater than maximum size.');
      return;
    }
    if (isCustomType && !form.customValue.trim()) {
      setLocalError(
        form.effectType === 'CUSTOM_EMOJI'
          ? 'Please enter at least one emoji (e.g. 🌸, 🌼).'
          : 'Please enter a valid image URL.'
      );
      return;
    }

    const startIso = toIsoOrNull(form.startDate);
    const endIso = toIsoOrNull(form.endDate);
    if (startIso && endIso && new Date(startIso) > new Date(endIso)) {
      setLocalError('Start date cannot be later than end date.');
      return;
    }

    await onSubmit({
      name: form.name.trim(),
      effectType: form.effectType,
      isActive: form.isActive,
      particleCount: form.particleCount,
      speed: form.speed,
      sizeMin: form.sizeMin,
      sizeMax: form.sizeMax,
      opacity: form.opacity,
      colors: form.colors,
      customValue: isCustomType ? form.customValue.trim() : null,
      enableOnMobile: form.enableOnMobile,
      startDate: startIso,
      endDate: endIso,
    });
  };

  const displayError = localError || errorMsg;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between bg-gray-50/70 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Sparkles size={16} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                {editingItem ? 'Edit Seasonal Effect Preset' : 'Create Seasonal Effect Preset'}
              </h2>
              <p className="text-[11px] text-gray-500">
                Configure particle physics, colors, schedule, and test live before saving.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 rounded-lg transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5">
          {displayError && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {displayError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column: Form Controls */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Preset Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Sinhala & Tamil New Year Petals"
                    className={inputCls}
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Effect Type *</label>
                  <select
                    value={form.effectType}
                    onChange={(e) => handleTypeChange(e.target.value as SeasonalEffectType)}
                    className={inputCls}
                  >
                    {EFFECT_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Conditional Custom Value */}
              {isCustomType && (
                <div>
                  <label className={labelCls}>
                    {form.effectType === 'CUSTOM_EMOJI'
                      ? 'Custom Emoji(s) (comma separated) *'
                      : 'Custom Image URL *'}
                  </label>
                  <input
                    type="text"
                    value={form.customValue}
                    onChange={(e) => setForm((p) => ({ ...p, customValue: e.target.value }))}
                    placeholder={
                      form.effectType === 'CUSTOM_EMOJI'
                        ? 'e.g. 🌸, 🌼, 🍃'
                        : 'https://aswanna-bucket.s3.../particle.png'
                    }
                    className={inputCls}
                  />
                </div>
              )}

              {/* Numeric Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-gray-50/70 p-3 rounded-xl border border-gray-200">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                    <span>Particle Count</span>
                    <span className="font-mono text-emerald-700">{form.particleCount}</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={300}
                    step={5}
                    value={form.particleCount}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, particleCount: Number(e.target.value) }))
                    }
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>10</span>
                    <span>300</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                    <span>Fall Speed</span>
                    <span className="font-mono text-emerald-700">{form.speed.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={10}
                    step={0.1}
                    value={form.speed}
                    onChange={(e) => setForm((p) => ({ ...p, speed: Number(e.target.value) }))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>0.2</span>
                    <span>10.0</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                    <span>Opacity</span>
                    <span className="font-mono text-emerald-700">{form.opacity.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1.0}
                    step={0.05}
                    value={form.opacity}
                    onChange={(e) => setForm((p) => ({ ...p, opacity: Number(e.target.value) }))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>0.1</span>
                    <span>1.0</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={labelCls}>Size Min (px)</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={form.sizeMin}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, sizeMin: Math.max(1, Number(e.target.value) || 1) }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Size Max (px)</label>
                    <input
                      type="number"
                      min={1}
                      max={150}
                      value={form.sizeMax}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, sizeMax: Math.max(1, Number(e.target.value) || 1) }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              {/* Colors Array Manager */}
              <div>
                <label className={labelCls}>Particle Colors ({form.colors.length}/20)</label>
                <div className="flex flex-wrap items-center gap-2 p-2.5 bg-gray-50 border border-gray-200 rounded-xl">
                  {form.colors.map((color, idx) => (
                    <div
                      key={`${color}-${idx}`}
                      className="inline-flex items-center gap-1.5 pl-1.5 pr-1 py-0.5 bg-white border border-gray-200 rounded-full text-[11px] font-mono text-gray-700"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-gray-300 shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span>{color}</span>
                      {form.colors.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveColor(idx)}
                          className="p-0.5 text-gray-400 hover:text-red-600 rounded-full cursor-pointer"
                          title="Remove color"
                        >
                          <Trash2 size={11} />
                        </button>
                      )}
                    </div>
                  ))}
                  <div className="inline-flex items-center gap-1.5 ml-auto">
                    <input
                      type="color"
                      value={newColor}
                      onChange={(e) => setNewColor(e.target.value)}
                      className="w-7 h-7 rounded border border-gray-300 cursor-pointer p-0 bg-transparent"
                      title="Pick color"
                    />
                    <button
                      type="button"
                      onClick={handleAddColor}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-md text-[11px] font-semibold cursor-pointer transition-colors"
                    >
                      <Plus size={12} />
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Optional Schedule */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} className="text-gray-400" />
                      Start Date (Optional)
                    </span>
                  </label>
                  <input
                    type="datetime-local"
                    value={form.startDate}
                    onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} className="text-gray-400" />
                      End Date (Optional)
                    </span>
                  </label>
                  <input
                    type="datetime-local"
                    value={form.endDate}
                    onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.enableOnMobile}
                    onChange={(e) => setForm((p) => ({ ...p, enableOnMobile: e.target.checked }))}
                    className="w-4 h-4 rounded accent-emerald-600 cursor-pointer"
                  />
                  <span className="text-xs font-medium text-gray-700 inline-flex items-center gap-1">
                    <Smartphone size={13} className="text-gray-400" />
                    Enable on Mobile (&lt; 768px)
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                    className="w-4 h-4 rounded accent-emerald-600 cursor-pointer"
                  />
                  <span className="text-xs font-medium text-gray-700">
                    Activate immediately on save
                  </span>
                </label>
              </div>
            </div>

            {/* Right Column: Live Preview Box */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-gray-700 inline-flex items-center gap-1.5">
                  <Eye size={13} className="text-emerald-600" />
                  Live Effect Preview
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewDarkBg((v) => !v)}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 cursor-pointer transition-colors"
                >
                  {previewDarkBg ? 'Dark Backdrop' : 'Light Backdrop'}
                </button>
              </div>

              <div
                className={`relative flex-1 min-h-[260px] lg:min-h-[360px] rounded-xl overflow-hidden border border-gray-200 flex items-center justify-center transition-colors ${
                  previewDarkBg
                    ? 'bg-gradient-to-br from-[#0b2519] via-[#123927] to-[#0f172a]'
                    : 'bg-gradient-to-br from-emerald-50 via-white to-sky-50'
                }`}
              >
                {previewOptions ? (
                  <ParticlesProvider init={initSeasonalParticlesEngine}>
                    <Particles
                      id="seasonal-effect-live-preview"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      options={previewOptions}
                    />
                  </ParticlesProvider>
                ) : (
                  <div className="text-center px-4">
                    <Sparkles
                      size={28}
                      className={`mx-auto mb-2 ${previewDarkBg ? 'text-emerald-400/50' : 'text-gray-300'}`}
                    />
                    <p className={`text-xs font-medium ${previewDarkBg ? 'text-emerald-100/70' : 'text-gray-500'}`}>
                      {form.effectType === 'NONE'
                        ? 'Effect is set to NONE'
                        : 'Provide a valid custom value to preview'}
                    </p>
                  </div>
                )}

                <div
                  className={`pointer-events-none relative z-10 px-3 py-1.5 rounded-full text-[11px] font-semibold backdrop-blur-xs border ${
                    previewDarkBg
                      ? 'bg-black/25 text-white/85 border-white/15'
                      : 'bg-white/75 text-gray-700 border-gray-200'
                  }`}
                >
                  aswanna.lk Preview ({form.effectType})
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-5 pt-4 border-t border-gray-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              {editingItem ? 'Save Changes' : 'Create Preset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
