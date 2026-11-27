import { NextResponse } from 'next/server';
import { mapWmoCode, type WeatherData } from '@/lib/weather';

const OPEN_METEO_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=22.8046&longitude=86.2029&current=temperature_2m,weather_code,is_day&timezone=Asia%2FKolkata';

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

let cachedWeather: { data: WeatherData; expiresAt: number } | null = null;

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
    is_day?: number;
  };
}

export async function GET() {
  const now = Date.now();

  if (cachedWeather && cachedWeather.expiresAt > now) {
    return NextResponse.json(cachedWeather.data, {
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=300',
      },
    });
  }

  try {
    const res = await fetch(OPEN_METEO_URL, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      throw new Error(`Open-Meteo returned ${res.status}`);
    }

    const json = (await res.json()) as OpenMeteoResponse;
    const temp = json.current?.temperature_2m ?? 24;
    const code = json.current?.weather_code ?? 0;
    const isDay = (json.current?.is_day ?? 1) === 1;
    const { condition, label } = mapWmoCode(code);

    const payload: WeatherData = {
      temperature: Math.round(temp),
      weatherCode: code,
      isDay,
      condition,
      label,
      fetchedAt: new Date().toISOString(),
    };

    cachedWeather = {
      data: payload,
      expiresAt: now + CACHE_TTL_MS,
    };

    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=300',
      },
    });
  } catch {
    if (cachedWeather) {
      return NextResponse.json(cachedWeather.data, {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=300',
        },
      });
    }

    const fallback: WeatherData = {
      temperature: 24,
      weatherCode: 0,
      isDay: true,
      condition: 'clear',
      label: 'Clear',
      fetchedAt: new Date().toISOString(),
      fallback: true,
    };

    return NextResponse.json(fallback, {
      headers: {
        'Cache-Control': 'public, s-maxage=300',
      },
    });
  }
}
