export type WeatherCondition =
  | 'clear'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'snow'
  | 'thunderstorm';

export interface WeatherData {
  temperature: number;
  weatherCode: number;
  isDay: boolean;
  condition: WeatherCondition;
  label: string;
  fetchedAt: string;
  fallback?: boolean;
}

export type TimePhase = 'sunrise' | 'day' | 'sunset' | 'night';

export function mapWmoCode(code: number): { condition: WeatherCondition; label: string } {
  if (code === 0) return { condition: 'clear', label: 'Clear' };
  if (code === 1 || code === 2) return { condition: 'cloudy', label: 'Partly Cloudy' };
  if (code === 3) return { condition: 'cloudy', label: 'Overcast' };
  if (code === 45 || code === 48) return { condition: 'fog', label: 'Foggy' };
  if (code >= 51 && code <= 57) return { condition: 'rain', label: 'Drizzle' };
  if (code >= 61 && code <= 67) return { condition: 'rain', label: 'Rain' };
  if (code >= 71 && code <= 77) return { condition: 'snow', label: 'Snow' };
  if (code >= 80 && code <= 82) return { condition: 'rain', label: 'Showers' };
  if (code === 85 || code === 86) return { condition: 'snow', label: 'Snow Showers' };
  if (code >= 95 && code <= 99) return { condition: 'thunderstorm', label: 'Thunderstorm' };
  return { condition: 'clear', label: 'Clear' };
}

export function getJamshedpurHour(): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    hour12: false,
  }).formatToParts(new Date());
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '12';
  const hour = Number.parseInt(hourStr, 10);
  return Number.isNaN(hour) ? 12 : hour % 24;
}

export function getJamshedpurTimeString(): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());
}

export function getTimePhase(isDay: boolean, hour: number): TimePhase {
  if (hour >= 5 && hour < 7) return 'sunrise';
  if (hour >= 16 && hour < 19) return 'sunset';
  if (!isDay || hour >= 19 || hour < 5) return 'night';
  return 'day';
}
