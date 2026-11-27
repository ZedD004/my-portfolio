import { NextResponse } from 'next/server';

const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const RECENTLY_PLAYED_URL =
  'https://api.spotify.com/v1/me/player/recently-played?limit=1';
const TOP_TRACKS_URL =
  'https://api.spotify.com/v1/me/top/tracks?time_range=short_term&limit=5';

const RESPONSE_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export interface SpotifyTrackItem {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumImageUrl: string | null;
  trackUrl: string;
  playedAt?: string;
}

export interface SpotifyApiPayload {
  configured: boolean;
  error?: string;
  lastPlayed: SpotifyTrackItem | null;
  topTracks: SpotifyTrackItem[];
}

interface SpotifyImage {
  url: string;
  width?: number;
  height?: number;
}

interface SpotifyArtist {
  name: string;
}

interface SpotifyTrackRaw {
  id: string;
  name: string;
  artists: SpotifyArtist[];
  album?: {
    name?: string;
    images?: SpotifyImage[];
  };
  external_urls?: {
    spotify?: string;
  };
}

interface RecentlyPlayedResponse {
  items?: Array<{
    track?: SpotifyTrackRaw;
    played_at?: string;
  }>;
}

interface TopTracksResponse {
  items?: SpotifyTrackRaw[];
}

interface TokenResponse {
  access_token?: string;
  expires_in?: number;
}

let cachedResponse: { data: SpotifyApiPayload; expiresAt: number } | null = null;
let cachedToken: { token: string; expiresAt: number } | null = null;

function mapTrack(raw: SpotifyTrackRaw, playedAt?: string): SpotifyTrackItem {
  const images = raw.album?.images ?? [];
  const albumImageUrl = images[1]?.url ?? images[0]?.url ?? null;

  return {
    id: raw.id,
    title: raw.name,
    artist: raw.artists.map((a) => a.name).join(', '),
    album: raw.album?.name ?? '',
    albumImageUrl,
    trackUrl:
      raw.external_urls?.spotify ?? `https://open.spotify.com/track/${raw.id}`,
    ...(playedAt ? { playedAt } : {}),
  };
}

async function getAccessToken(
  clientId: string,
  clientSecret: string,
  refreshToken: string
): Promise<string | null> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now) {
    return cachedToken.token;
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const res = await fetch(SPOTIFY_TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) return null;

  const json = (await res.json()) as TokenResponse;
  if (!json.access_token) return null;

  const expiresInMs = Math.max(60, (json.expires_in ?? 3600) - 60) * 1000;
  cachedToken = {
    token: json.access_token,
    expiresAt: now + expiresInMs,
  };

  return json.access_token;
}

export async function GET() {
  const now = Date.now();

  if (cachedResponse && cachedResponse.expiresAt > now) {
    return NextResponse.json(cachedResponse.data, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
      },
    });
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    const payload: SpotifyApiPayload = {
      configured: false,
      lastPlayed: null,
      topTracks: [],
    };
    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=60',
      },
    });
  }

  try {
    const accessToken = await getAccessToken(clientId, clientSecret, refreshToken);

    if (!accessToken) {
      const payload: SpotifyApiPayload = {
        configured: true,
        error: 'Spotify service temporarily unavailable.',
        lastPlayed: null,
        topTracks: [],
      };
      return NextResponse.json(payload, {
        headers: {
          'Cache-Control': 'public, s-maxage=60',
        },
      });
    }

    const authHeaders = {
      Authorization: `Bearer ${accessToken}`,
    };

    const [recentRes, topRes] = await Promise.all([
      fetch(RECENTLY_PLAYED_URL, {
        headers: authHeaders,
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(5000),
      }),
      fetch(TOP_TRACKS_URL, {
        headers: authHeaders,
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(5000),
      }),
    ]);

    let lastPlayed: SpotifyTrackItem | null = null;
    let topTracks: SpotifyTrackItem[] = [];

    if (recentRes.ok) {
      const recentJson = (await recentRes.json()) as RecentlyPlayedResponse;
      const latestItem = recentJson.items?.[0];
      if (latestItem?.track) {
        lastPlayed = mapTrack(latestItem.track, latestItem.played_at);
      }
    }

    if (topRes.ok) {
      const topJson = (await topRes.json()) as TopTracksResponse;
      topTracks = (topJson.items ?? []).slice(0, 5).map((t) => mapTrack(t));
    }

    if (!recentRes.ok && !topRes.ok) {
      if (recentRes.status === 401 || topRes.status === 401) {
        cachedToken = null;
      }

      if (cachedResponse) {
        return NextResponse.json(cachedResponse.data, {
          headers: {
            'Cache-Control': 'public, s-maxage=60',
          },
        });
      }

      const payload: SpotifyApiPayload = {
        configured: true,
        error: 'Spotify service temporarily unavailable.',
        lastPlayed: null,
        topTracks: [],
      };
      return NextResponse.json(payload, {
        headers: {
          'Cache-Control': 'public, s-maxage=60',
        },
      });
    }

    const payload: SpotifyApiPayload = {
      configured: true,
      lastPlayed,
      topTracks,
    };

    cachedResponse = {
      data: payload,
      expiresAt: now + RESPONSE_CACHE_TTL_MS,
    };

    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
      },
    });
  } catch {
    if (cachedResponse) {
      return NextResponse.json(cachedResponse.data, {
        headers: {
          'Cache-Control': 'public, s-maxage=60',
        },
      });
    }

    const payload: SpotifyApiPayload = {
      configured: true,
      error: 'Spotify service temporarily unavailable.',
      lastPlayed: null,
      topTracks: [],
    };
    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=60',
      },
    });
  }
}
