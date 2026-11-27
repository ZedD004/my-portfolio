'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ExternalLink, GlassCard } from '@/components/motion';
import { SPOTIFY_PROFILE_URL } from '@/data/scrapbook';
import type { SpotifyApiPayload } from '@/app/api/spotify/route';

function SpotifyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 text-emerald-400">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.503 17.306a.748.748 0 0 1-1.028.249c-2.815-1.72-6.36-2.109-10.535-1.154a.749.749 0 1 1-.334-1.46c4.568-1.044 8.487-.595 11.648 1.337.353.215.464.675.249 1.028zm1.469-3.266a.936.936 0 0 1-1.287.308c-3.222-1.98-8.133-2.554-11.945-1.396a.937.937 0 1 1-.544-1.793c4.354-1.321 9.766-.681 13.468 1.594.44.27.578.847.308 1.287zm.126-3.401c-3.864-2.295-10.241-2.506-13.93-1.386a1.124 1.124 0 1 1-.653-2.151c4.236-1.286 11.278-1.038 15.729 1.605a1.124 1.124 0 0 1-1.146 1.932z" />
    </svg>
  );
}

function formatRelativeTime(isoDate?: string): string {
  if (!isoDate) return 'Recently';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return 'Just now';

  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function SpotifyCard() {
  const [data, setData] = useState<SpotifyApiPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadSpotify = async () => {
      try {
        const res = await fetch('/api/spotify');
        if (!res.ok) return;
        const json = (await res.json()) as SpotifyApiPayload;
        if (active) setData(json);
      } catch {
        // Keep clean fallback state
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadSpotify();
    const timer = setInterval(loadSpotify, 5 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const lastPlayed = data?.lastPlayed ?? null;
  const topTracks = data?.topTracks ?? [];

  return (
    <GlassCard className="h-full">
      <div className="flex h-full flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <SpotifyIcon />
            <p className="text-xs font-semibold uppercase tracking-widest text-white/50">
              Spotify Rotation
            </p>
          </div>
          <ExternalLink
            href={SPOTIFY_PROFILE_URL}
            className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 transition hover:border-emerald-400/45 hover:bg-emerald-400/20"
          >
            Profile ↗
          </ExternalLink>
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div className="flex flex-1 flex-col gap-3">
            <div className="h-16 animate-pulse rounded-xl bg-white/[0.04]" />
            <div className="h-4 w-28 animate-pulse rounded bg-white/[0.04]" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-9 animate-pulse rounded-lg bg-white/[0.03]"
                />
              ))}
            </div>
          </div>
        )}

        {/* Unconfigured / Error fallback */}
        {!loading && (!data?.configured || data?.error) && !lastPlayed && topTracks.length === 0 && (
          <div className="flex flex-1 flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <div>
              <p className="text-xs font-semibold text-white/80">
                {data?.configured === false
                  ? 'Spotify rotation is not configured yet'
                  : 'Spotify feed temporarily unavailable'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/45">
                Check back shortly or visit my profile directly.
              </p>
            </div>
            <ExternalLink
              href={SPOTIFY_PROFILE_URL}
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white/75 transition hover:border-white/30 hover:text-white"
            >
              Open Spotify ↗
            </ExternalLink>
          </div>
        )}

        {/* Live Data */}
        {!loading && (lastPlayed || topTracks.length > 0) && (
          <div className="flex flex-1 flex-col gap-4">
            {/* Last Played */}
            {lastPlayed && (
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-white/40">
                  <span className="text-emerald-300/85">Last Played</span>
                  <span>{formatRelativeTime(lastPlayed.playedAt)}</span>
                </div>
                <ExternalLink
                  href={lastPlayed.trackUrl}
                  className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-2.5 transition hover:border-emerald-400/35 hover:bg-white/[0.08]"
                >
                  {lastPlayed.albumImageUrl ? (
                    <Image
                      src={lastPlayed.albumImageUrl}
                      alt={`${lastPlayed.album} cover`}
                      width={48}
                      height={48}
                      className="h-12 w-12 shrink-0 rounded-lg border border-white/10 object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-xs text-white/40">
                      ♪
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white group-hover:text-emerald-200">
                      {lastPlayed.title}
                    </p>
                    <p className="truncate text-xs text-white/50">
                      {lastPlayed.artist}
                    </p>
                  </div>
                  <span className="text-xs text-white/30 transition group-hover:text-emerald-300">
                    ↗
                  </span>
                </ExternalLink>
              </div>
            )}

            {/* Top Tracks This Month */}
            {topTracks.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/40">
                  Top Tracks This Month
                </p>
                <ol className="flex flex-col gap-1.5">
                  {topTracks.map((track, index) => (
                    <li key={track.id}>
                      <ExternalLink
                        href={track.trackUrl}
                        className="group flex items-center gap-2.5 rounded-lg border border-white/5 bg-white/[0.02] px-2.5 py-1.5 transition hover:border-white/15 hover:bg-white/[0.06]"
                      >
                        <span className="w-4 shrink-0 text-[11px] font-semibold tabular-nums text-white/35">
                          {index + 1}
                        </span>
                        {track.albumImageUrl ? (
                          <Image
                            src={track.albumImageUrl}
                            alt={`${track.album} thumbnail`}
                            width={28}
                            height={28}
                            className="h-7 w-7 shrink-0 rounded object-cover"
                          />
                        ) : (
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-white/5 text-[10px] text-white/40">
                            ♪
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-white/90 group-hover:text-white">
                            {track.title}
                          </p>
                          <p className="truncate text-[11px] text-white/45">
                            {track.artist}
                          </p>
                        </div>
                        <span className="text-[11px] text-white/25 transition group-hover:text-emerald-300">
                          ↗
                        </span>
                      </ExternalLink>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </div>
    </GlassCard>
  );
}
