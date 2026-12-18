import { apiRequest } from './apiClient';

export type SeasonalEffectType =
  | 'NONE'
  | 'SNOW'
  | 'RAIN'
  | 'PETALS'
  | 'CONFETTI'
  | 'SPARKLES'
  | 'LEAVES'
  | 'CUSTOM_EMOJI'
  | 'CUSTOM_IMAGE';

export interface SeasonalEffectConfig {
  id?: string;
  name?: string;
  effectType: SeasonalEffectType;
  isActive: boolean;
  particleCount?: number;
  speed?: number;
  sizeMin?: number;
  sizeMax?: number;
  opacity?: number;
  colors?: string[];
  customValue?: string | null;
  enableOnMobile?: boolean;
  startDate?: string | null;
  endDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type SeasonalEffectPayload = Omit<
  SeasonalEffectConfig,
  'id' | 'createdAt' | 'updatedAt'
>;

export const seasonalEffectService = {
  getActive(): Promise<SeasonalEffectConfig> {
    return apiRequest<SeasonalEffectConfig>('/seasonal-effect/active');
  },

  getAll(): Promise<SeasonalEffectConfig[]> {
    return apiRequest<SeasonalEffectConfig[]>('/admin/seasonal-effects', { auth: true });
  },

  create(payload: SeasonalEffectPayload): Promise<SeasonalEffectConfig> {
    return apiRequest<SeasonalEffectConfig>('/admin/seasonal-effects', {
      method: 'POST',
      auth: true,
      body: payload,
    });
  },

  update(id: string, payload: Partial<SeasonalEffectPayload>): Promise<SeasonalEffectConfig> {
    return apiRequest<SeasonalEffectConfig>(`/admin/seasonal-effects/${id}`, {
      method: 'PUT',
      auth: true,
      body: payload,
    });
  },

  activate(id: string): Promise<SeasonalEffectConfig> {
    return apiRequest<SeasonalEffectConfig>(`/admin/seasonal-effects/${id}/activate`, {
      method: 'PATCH',
      auth: true,
    });
  },

  remove(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/admin/seasonal-effects/${id}`, {
      method: 'DELETE',
      auth: true,
    });
  },
};
