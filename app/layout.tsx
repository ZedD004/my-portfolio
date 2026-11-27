import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { AmbientBackground } from '@/components/ambient-background';
import {
  WeatherProvider,
  WeatherAtmosphere,
  WeatherPreviewPill,
} from '@/components/weather-atmosphere';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Zedd · Portfolio', template: '%s · Zedd' },
  description: 'Developer · Creator · Open to Software & Python/AI Internships.',
  metadataBase: new URL('https://yourdomain.com'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Zedd Portfolio',
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="relative min-h-full bg-black text-[#ededed]">
        <WeatherProvider>
          {/* Fixed animated warm/cool mirror gradient orbs */}
          <AmbientBackground />

          {/* Weather-reactive particle canvas layer */}
          <WeatherAtmosphere />

          {/* Page content — sits above background & particles */}
          <div className="relative z-10 flex min-h-screen flex-col">
            {children}
          </div>

          {/* Discreet weather-mode tester pill */}
          <WeatherPreviewPill />
        </WeatherProvider>
      </body>
    </html>
  );
}
