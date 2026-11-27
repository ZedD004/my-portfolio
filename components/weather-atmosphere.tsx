'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  getJamshedpurHour,
  getJamshedpurTimeString,
  getTimePhase,
  type TimePhase,
  type WeatherCondition,
  type WeatherData,
} from '@/lib/weather';

export type WeatherPreviewMode = 'live' | 'rain' | 'thunderstorm' | 'snow';

interface WeatherContextValue {
  weather: WeatherData;
  timeStr: string;
  hour: number;
  phase: TimePhase;
  previewMode: WeatherPreviewMode;
  setPreviewMode: (mode: WeatherPreviewMode) => void;
}

const DEFAULT_WEATHER: WeatherData = {
  temperature: 24,
  weatherCode: 0,
  isDay: true,
  condition: 'clear',
  label: 'Clear',
  fetchedAt: '',
  fallback: true,
};

const WeatherContext = createContext<WeatherContextValue>({
  weather: DEFAULT_WEATHER,
  timeStr: '4:50 PM',
  hour: 16,
  phase: 'sunset',
  previewMode: 'live',
  setPreviewMode: () => {},
});

export function useWeather() {
  return useContext(WeatherContext);
}

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const ONE_MINUTE_MS = 60 * 1000;

export function WeatherProvider({ children }: { children: ReactNode }) {
  const [liveWeather, setLiveWeather] = useState<WeatherData>(DEFAULT_WEATHER);
  const [previewMode, setPreviewMode] = useState<WeatherPreviewMode>('live');
  const [timeStr, setTimeStr] = useState<string>('');
  const [hour, setHour] = useState<number>(16);

  useEffect(() => {
    const syncClock = () => {
      setTimeStr(getJamshedpurTimeString());
      setHour(getJamshedpurHour());
    };

    syncClock();
    const clockTimer = setInterval(syncClock, ONE_MINUTE_MS);
    return () => clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    let active = true;

    const fetchWeather = async () => {
      try {
        const res = await fetch('/api/weather');
        if (!res.ok) return;
        const data = (await res.json()) as WeatherData;
        if (active) setLiveWeather(data);
      } catch {
        // Keep last known / fallback weather silently
      }
    };

    void fetchWeather();
    const weatherTimer = setInterval(fetchWeather, FIFTEEN_MINUTES_MS);
    return () => {
      active = false;
      clearInterval(weatherTimer);
    };
  }, []);

  const weather = useMemo<WeatherData>(() => {
    if (previewMode === 'live') return liveWeather;
    const previewLabels: Record<Exclude<WeatherPreviewMode, 'live'>, string> = {
      rain: 'Rain (Preview)',
      thunderstorm: 'Thunder (Preview)',
      snow: 'Snow (Preview)',
    };
    return {
      ...liveWeather,
      condition: previewMode,
      label: previewLabels[previewMode],
    };
  }, [liveWeather, previewMode]);

  const phase = getTimePhase(weather.isDay, hour);

  return (
    <WeatherContext.Provider
      value={{ weather, timeStr, hour, phase, previewMode, setPreviewMode }}
    >
      {children}
    </WeatherContext.Provider>
  );
}

// ── Canvas Particle Engine ─────────────────────────────────────

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  length: number;
  alpha: number;
  phaseOffset: number;
}

function createParticles(
  condition: WeatherCondition,
  width: number,
  height: number
): Particle[] {
  const count =
    condition === 'rain' || condition === 'thunderstorm'
      ? 115
      : condition === 'snow'
        ? 70
        : condition === 'fog'
          ? 24
          : 44;

  return Array.from({ length: count }, () => {
    if (condition === 'rain' || condition === 'thunderstorm') {
      const speed = 10 + Math.random() * 8;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: -1.8 - Math.random() * 1.2,
        vy: speed,
        size: 1 + Math.random() * 0.8,
        length: 12 + Math.random() * 14,
        alpha: 0.18 + Math.random() * 0.3,
        phaseOffset: Math.random() * Math.PI * 2,
      };
    }

    if (condition === 'snow') {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: 0.6 + Math.random() * 1.1,
        size: 1.5 + Math.random() * 2.5,
        length: 0,
        alpha: 0.22 + Math.random() * 0.38,
        phaseOffset: Math.random() * Math.PI * 2,
      };
    }

    if (condition === 'fog') {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0.15 + Math.random() * 0.25,
        vy: (Math.random() - 0.5) * 0.08,
        size: 80 + Math.random() * 120,
        length: 0,
        alpha: 0.02 + Math.random() * 0.035,
        phaseOffset: Math.random() * Math.PI * 2,
      };
    }

    // Clear / Cloudy ambient dust motes
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.25,
      size: 1 + Math.random() * 1.8,
      length: 0,
      alpha: 0.16 + Math.random() * 0.28,
      phaseOffset: Math.random() * Math.PI * 2,
    };
  });
}

export function WeatherAtmosphere() {
  const { weather, phase } = useWeather();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let particles = createParticles(weather.condition, width, height);
    let animId = 0;
    let lightningAlpha = 0;
    let nextFlashAt = performance.now() + 2500 + Math.random() * 5500;

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      particles = createParticles(weather.condition, width, height);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const renderFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      const isWarmMote = phase === 'day' || phase === 'sunrise' || phase === 'sunset';

      for (const p of particles) {
        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (weather.condition === 'snow' || weather.condition === 'clear' || weather.condition === 'cloudy') {
            p.x += Math.sin(now * 0.001 + p.phaseOffset) * 0.22;
          }

          if (p.y > height + 30) {
            p.y = -20;
            p.x = Math.random() * width;
          } else if (p.y < -30) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }

          if (p.x > width + p.size) p.x = -p.size;
          if (p.x < -p.size) p.x = width + p.size;
        }

        if (weather.condition === 'rain' || weather.condition === 'thunderstorm') {
          ctx.strokeStyle = `rgba(103, 232, 249, ${p.alpha})`;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.4, p.y + p.length);
          ctx.stroke();
        } else if (weather.condition === 'fog') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(186, 230, 253, ${p.alpha})`);
          grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (weather.condition === 'snow') {
          ctx.fillStyle = `rgba(224, 242, 254, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const rgb = isWarmMote ? '251, 191, 36' : '56, 189, 248';
          const twinkle = 0.7 + 0.3 * Math.sin(now * 0.002 + p.phaseOffset);
          ctx.fillStyle = `rgba(${rgb}, ${p.alpha * twinkle})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Subtle screen-edge ambient lightning flash during thunderstorms
      if (!reducedMotion && weather.condition === 'thunderstorm') {
        if (now >= nextFlashAt) {
          lightningAlpha = 0.18;
          nextFlashAt = now + 3500 + Math.random() * 6500;
        }
        if (lightningAlpha > 0.003) {
          const edgeGrad = ctx.createRadialGradient(
            width * 0.5,
            height * 0.5,
            Math.min(width, height) * 0.2,
            width * 0.5,
            height * 0.5,
            Math.max(width, height) * 0.75
          );
          edgeGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
          edgeGrad.addColorStop(1, `rgba(186, 230, 253, ${lightningAlpha})`);
          ctx.fillStyle = edgeGrad;
          ctx.fillRect(0, 0, width, height);
          lightningAlpha *= 0.88;
        }
      }

      if (!reducedMotion) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    if (reducedMotion) {
      renderFrame(performance.now());
    } else {
      animId = requestAnimationFrame(renderFrame);
    }

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(animId);
      } else if (!reducedMotion) {
        animId = requestAnimationFrame(renderFrame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [weather.condition, phase]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}

// ── Live Jamshedpur Time & Weather Badge ──────────────────────

function WeatherConditionGlyph({ condition }: { condition: WeatherCondition }) {
  switch (condition) {
    case 'rain':
    case 'thunderstorm':
      return <span aria-hidden="true" className="text-cyan-400">🌧</span>;
    case 'snow':
      return <span aria-hidden="true" className="text-sky-200">❄</span>;
    case 'fog':
      return <span aria-hidden="true" className="text-white/60">🌫</span>;
    case 'cloudy':
      return <span aria-hidden="true" className="text-sky-300">☁</span>;
    default:
      return <span aria-hidden="true" className="text-amber-400">☀</span>;
  }
}

export function JamshedpurWeatherBadge() {
  const { weather, timeStr } = useWeather();

  return (
    <div
      className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-white/75 backdrop-blur-md"
      title="Live hometown time & weather (Jamshedpur, IN)"
    >
      <WeatherConditionGlyph condition={weather.condition} />
      <span className="text-white/90">Jamshedpur</span>
      <span className="text-white/30">•</span>
      <span className="tabular-nums text-white/80">
        {timeStr ? `${timeStr} IST` : 'IST'}
      </span>
      <span className="text-white/30">•</span>
      <span className="tabular-nums text-amber-300/90">
        {weather.temperature}°C {weather.label}
      </span>
    </div>
  );
}

// ── Discreet Bottom-Right Weather Preview Pill ────────────────

const PREVIEW_OPTIONS: { id: WeatherPreviewMode; label: string }[] = [
  { id: 'live', label: 'Live' },
  { id: 'rain', label: 'Rain' },
  { id: 'thunderstorm', label: 'Thunder' },
  { id: 'snow', label: 'Snow' },
];

export function WeatherPreviewPill() {
  const { previewMode, setPreviewMode } = useWeather();

  return (
    <div
      role="group"
      aria-label="Weather atmosphere preview"
      className="fixed bottom-4 right-4 z-40 flex items-center gap-0.5 rounded-full border border-white/10 bg-black/60 p-1 backdrop-blur-xl shadow-lg"
    >
      {PREVIEW_OPTIONS.map((opt) => {
        const active = previewMode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setPreviewMode(opt.id)}
            aria-pressed={active}
            className={[
              'rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-all cursor-pointer',
              active
                ? 'bg-white/15 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)]'
                : 'text-white/45 hover:text-white/80',
            ].join(' ')}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
