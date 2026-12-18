import type { Engine, ISourceOptions } from '@tsparticles/engine';
import { loadSlim } from '@tsparticles/slim';
import type { SeasonalEffectConfig } from '../services/seasonalEffect.service';

export async function initSeasonalParticlesEngine(engine: Engine): Promise<void> {
  await loadSlim(engine);
}

function normalizeColors(colors: unknown, fallback: string[]): string[] {
  if (!Array.isArray(colors)) return fallback;
  const cleaned = colors
    .map((c) => (typeof c === 'string' ? c.trim() : ''))
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function parseEmojiValues(customValue: string | null | undefined): string[] {
  if (!customValue || !customValue.trim()) return ['🌸'];
  const tokens = customValue
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return tokens.length > 0 ? tokens : ['🌸'];
}

function buildCustomImageUrl(customValue: string | null | undefined): string | null {
  if (!customValue) return null;
  const trimmed = customValue.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/') || trimmed.startsWith('data:image/')) {
    return trimmed;
  }
  return null;
}

export function buildParticleOptions(config: SeasonalEffectConfig | null | undefined): ISourceOptions | null {
  if (!config || !config.isActive || config.effectType === 'NONE') {
    return null;
  }

  const count = clamp(Number(config.particleCount ?? 80), 10, 300);
  const speed = clamp(Number(config.speed ?? 1.5), 0.1, 20);
  const sizeMin = clamp(Number(config.sizeMin ?? 2), 1, 100);
  const sizeMax = Math.max(sizeMin, clamp(Number(config.sizeMax ?? 8), 1, 150));
  const opacity = clamp(Number(config.opacity ?? 0.8), 0.1, 1);

  const defaultColors =
    config.effectType === 'CONFETTI'
      ? ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6']
      : config.effectType === 'PETALS'
        ? ['#FDA4AF', '#F472B6', '#FBCFE8']
        : config.effectType === 'LEAVES'
          ? ['#22C55E', '#84CC16', '#F59E0B', '#D97706']
          : config.effectType === 'SPARKLES'
            ? ['#FDE047', '#FEF08A', '#FFFFFF']
            : ['#FFFFFF'];

  const colors = normalizeColors(config.colors, defaultColors);

  const base: ISourceOptions = {
    fullScreen: { enable: false },
    fpsLimit: 60,
    detectRetina: true,
    background: { color: { value: 'transparent' } },
    interactivity: {
      events: {
        onHover: { enable: false },
        onClick: { enable: false },
      },
    },
    particles: {
      number: {
        value: count,
        density: { enable: true, width: 1200, height: 800 },
      },
      color: { value: colors },
      opacity: { value: opacity },
      size: { value: { min: sizeMin, max: sizeMax } },
      move: {
        enable: true,
        speed,
        direction: 'bottom',
        angle: { value: 14, offset: 0 },
        random: false,
        straight: false,
        outModes: { default: 'out' },
      },
    },
  };

  switch (config.effectType) {
    case 'SNOW':
      return {
        ...base,
        particles: {
          ...base.particles,
          shape: {
            type: 'image',
            options: {
              image: {
                src: '/images/seasonal/snowflake.png',
                width: 64,
                height: 64,
                replaceColor: false,
              },
            },
          },
          size: { value: { min: Math.max(8, sizeMin * 2.5), max: Math.max(16, sizeMax * 3) } },
          opacity: { value: { min: Math.max(0.35, opacity * 0.55), max: opacity } },
          rotate: {
            value: { min: 0, max: 360 },
            direction: 'random',
            animation: { enable: true, speed: 3 },
          },
          move: {
            ...base.particles!.move,
            direction: 'bottom',
            angle: { value: 14, offset: 0 },
            speed: { min: Math.max(0.5, speed * 0.6), max: speed * 1.2 },
            drift: { min: -0.15, max: 0.15 },
            random: false,
            straight: false,
            outModes: { default: 'out' },
          },
        },
      };

    case 'RAIN':
      return {
        ...base,
        particles: {
          ...base.particles,
          shape: { type: 'line' },
          stroke: {
            width: clamp(Math.round(sizeMin), 1, 3),
            color: { value: colors },
          },
          size: { value: { min: Math.max(8, sizeMin * 3), max: Math.max(14, sizeMax * 3) } },
          rotate: { value: 90 },
          move: {
            ...base.particles!.move,
            speed: Math.max(8, speed * 6),
            direction: 'bottom',
            angle: { value: 0, offset: 0 },
            straight: true,
            drift: 0,
          },
        },
      };

    case 'PETALS':
    case 'LEAVES':
      return {
        ...base,
        particles: {
          ...base.particles,
          shape: {
            type: 'polygon',
            options: {
              polygon: { sides: config.effectType === 'PETALS' ? 5 : 6 },
            },
          },
          size: { value: { min: Math.max(4, sizeMin), max: Math.max(8, sizeMax) } },
          rotate: {
            value: { min: 0, max: 360 },
            direction: 'random',
            animation: { enable: true, speed: 6 },
          },
          move: {
            ...base.particles!.move,
            direction: 'bottom',
            angle: { value: 18, offset: 0 },
            speed: { min: Math.max(0.5, speed * 0.6), max: speed * 1.1 },
            drift: { min: -0.25, max: 0.25 },
            random: false,
            straight: false,
          },
        },
      };

    case 'CONFETTI':
      return {
        ...base,
        particles: {
          ...base.particles,
          shape: { type: ['square', 'triangle', 'polygon'] },
          size: { value: { min: Math.max(3, sizeMin), max: Math.max(7, sizeMax) } },
          rotate: {
            value: { min: 0, max: 360 },
            direction: 'random',
            animation: { enable: true, speed: 18 },
          },
          move: {
            ...base.particles!.move,
            direction: 'bottom',
            angle: { value: 20, offset: 0 },
            speed: { min: Math.max(1, speed * 0.8), max: speed * 1.8 },
            drift: { min: -0.25, max: 0.25 },
            random: false,
            straight: false,
          },
        },
      };

    case 'SPARKLES':
      return {
        ...base,
        particles: {
          ...base.particles,
          shape: { type: 'star' },
          opacity: {
            value: { min: 0.1, max: opacity },
            animation: {
              enable: true,
              speed: 2.2,
              sync: false,
            },
          },
          size: {
            value: { min: sizeMin, max: sizeMax },
            animation: {
              enable: true,
              speed: 3,
              sync: false,
            },
          },
          move: {
            ...base.particles!.move,
            direction: 'none',
            speed: Math.max(0.2, speed * 0.45),
            random: true,
            outModes: { default: 'out' },
          },
        },
      };

    case 'CUSTOM_EMOJI': {
      const emojis = parseEmojiValues(config.customValue);
      return {
        ...base,
        particles: {
          ...base.particles,
          shape: {
            type: 'emoji',
            options: {
              emoji: {
                value: emojis,
              },
            },
          },
          size: { value: { min: Math.max(10, sizeMin * 2), max: Math.max(18, sizeMax * 2.5) } },
          rotate: {
            value: { min: -25, max: 25 },
            direction: 'random',
            animation: { enable: true, speed: 3 },
          },
          move: {
            ...base.particles!.move,
            direction: 'bottom',
            angle: { value: 16, offset: 0 },
            speed: { min: Math.max(0.6, speed * 0.7), max: speed * 1.2 },
            drift: { min: -0.2, max: 0.2 },
            random: false,
            straight: false,
          },
        },
      };
    }

    case 'CUSTOM_IMAGE': {
      const imageSrc = buildCustomImageUrl(config.customValue);
      if (!imageSrc) return null;
      return {
        ...base,
        particles: {
          ...base.particles,
          shape: {
            type: 'image',
            options: {
              image: {
                src: imageSrc,
                width: 32,
                height: 32,
                replaceColor: false,
              },
            },
          },
          size: { value: { min: Math.max(10, sizeMin * 2), max: Math.max(20, sizeMax * 2.5) } },
          rotate: {
            value: { min: 0, max: 360 },
            direction: 'random',
            animation: { enable: true, speed: 4 },
          },
          move: {
            ...base.particles!.move,
            direction: 'bottom',
            angle: { value: 14, offset: 0 },
            speed: { min: Math.max(0.6, speed * 0.7), max: speed * 1.2 },
            drift: { min: -0.15, max: 0.15 },
            random: false,
            straight: false,
          },
        },
      };
    }

    default:
      return null;
  }
}
