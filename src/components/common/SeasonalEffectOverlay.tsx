import { useEffect, useMemo, useState } from 'react';
import { Particles, ParticlesProvider } from '@tsparticles/react';
import {
  seasonalEffectService,
  type SeasonalEffectConfig,
} from '../../services/seasonalEffect.service';
import {
  buildParticleOptions,
  initSeasonalParticlesEngine,
} from '../../utils/seasonalParticles';

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getInitialMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

export default function SeasonalEffectOverlay() {
  const [config, setConfig] = useState<SeasonalEffectConfig | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(getInitialReducedMotion);
  const [isMobile, setIsMobile] = useState<boolean>(getInitialMobileViewport);

  useEffect(() => {
    let active = true;
    seasonalEffectService
      .getActive()
      .then((data) => {
        if (active) setConfig(data);
      })
      .catch(() => {
        // Non-critical visual enhancement: fail silently on network errors
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    motionQuery.addEventListener('change', handleMotionChange);
    window.addEventListener('resize', handleResize);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const options = useMemo(() => buildParticleOptions(config), [config]);

  if (
    !config ||
    !config.isActive ||
    config.effectType === 'NONE' ||
    prefersReducedMotion ||
    (config.enableOnMobile === false && isMobile) ||
    !options
  ) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden"
      aria-hidden="true"
    >
      <ParticlesProvider init={initSeasonalParticlesEngine}>
        <Particles
          id="aswanna-seasonal-effect-overlay"
          className="w-full h-full"
          options={options}
        />
      </ParticlesProvider>
    </div>
  );
}
