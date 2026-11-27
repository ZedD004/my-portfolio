'use client';

import type { CSSProperties } from 'react';
import { useWeather } from '@/components/weather-atmosphere';

/**
 * AmbientBackground
 * Fixed, pointer-events-none background behind all content featuring
 * medium-sized (380px–500px), blur-[100px]–blur-[120px] radial gradient orbs
 * in saturated warm amber/orange (#f59e0b, #ea580c) and electric blue/cyan (#0284c7, #06b6d4).
 *
 * Opacity sits in the ~0.35–0.45 sweet spot with saturated cores and wide
 * cross-viewport drift paths so warm/cool mirror reflections visibly glide
 * behind the frosted glass cards.
 */
export function AmbientBackground() {
  const { phase, weather } = useWeather();

  // Base visibility in the 0.35–0.45 range, modulated by local time & weather
  let warmOpacity = 0.4;
  let coolOpacity = 0.4;

  if (phase === 'sunset' || phase === 'sunrise') {
    warmOpacity = 0.45;
    coolOpacity = 0.36;
  } else if (phase === 'night') {
    warmOpacity = 0.36;
    coolOpacity = 0.44;
  } else {
    warmOpacity = 0.42;
    coolOpacity = 0.42;
  }

  // Emphasize cool cyan/blue sheen during rain or thunderstorm
  if (weather.condition === 'rain' || weather.condition === 'thunderstorm') {
    warmOpacity = Math.max(0.32, warmOpacity - 0.06);
    coolOpacity = Math.min(0.48, coolOpacity + 0.06);
  }

  const vars = {
    '--warm-opacity': warmOpacity,
    '--cool-opacity': coolOpacity,
  } as CSSProperties;

  return (
    <div aria-hidden="true" className="ambient-bg" style={vars}>
      <div className="orb orb-warm-1" />
      <div className="orb orb-cool-1" />
      <div className="orb orb-warm-2" />
      <div className="orb orb-cool-2" />
    </div>
  );
}
