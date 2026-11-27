'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ExternalLink, GlassCard } from '@/components/motion';

const DISCORD_USER_ID = '470484747471028225';
const LANYARD_WS_URL = 'wss://api.lanyard.rest/socket';
const LANYARD_REST_URL = `https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`;
const DISCORD_PROFILE_URL = `https://discord.com/users/${DISCORD_USER_ID}`;

type DiscordStatus = 'online' | 'idle' | 'dnd' | 'offline';

interface LanyardActivity {
  id: string;
  name: string;
  type: number;
  state?: string;
  details?: string;
  emoji?: {
    name?: string;
  };
}

interface LanyardUser {
  id: string;
  username: string;
  global_name?: string | null;
  avatar: string | null;
}

interface LanyardData {
  discord_user?: LanyardUser;
  discord_status?: DiscordStatus;
  activities?: LanyardActivity[];
}

interface LanyardRestResponse {
  success?: boolean;
  data?: LanyardData;
}

interface LanyardSocketMessage {
  op: number;
  t?: string;
  d?: LanyardData & { heartbeat_interval?: number };
}

const STATUS_META: Record<
  DiscordStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  online: {
    label: 'Online',
    dotClass: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]',
    badgeClass: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  },
  idle: {
    label: 'Idle',
    dotClass: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]',
    badgeClass: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
  },
  dnd: {
    label: 'DND',
    dotClass: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.85)]',
    badgeClass: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
  },
  offline: {
    label: 'Offline',
    dotClass: 'bg-zinc-500',
    badgeClass: 'border-white/10 bg-white/5 text-white/50',
  },
};

function DiscordLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 text-indigo-300/80">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function getAvatarUrl(user?: LanyardUser): string {
  if (user?.avatar) {
    const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=128`;
  }
  return 'https://cdn.discordapp.com/embed/avatars/0.png';
}

interface DiscordCardProps {
  onCopy?: (text: string, label: string) => void;
}

export function DiscordCard({ onCopy }: DiscordCardProps) {
  const [presence, setPresence] = useState<LanyardData | null>(null);
  const [copiedLocal, setCopiedLocal] = useState(false);

  useEffect(() => {
    let active = true;
    let ws: WebSocket | null = null;
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
    let fallbackTimer: ReturnType<typeof setInterval> | null = null;

    const fetchRest = async () => {
      try {
        const res = await fetch(LANYARD_REST_URL, { cache: 'no-store' });
        if (!res.ok) return;
        const json = (await res.json()) as LanyardRestResponse;
        if (active && json.success && json.data) {
          setPresence(json.data);
        }
      } catch {
        // Silent fallback when offline/unreachable
      }
    };

    void fetchRest();

    try {
      ws = new WebSocket(LANYARD_WS_URL);

      ws.onmessage = (event) => {
        if (!active || typeof event.data !== 'string') return;
        try {
          const msg = JSON.parse(event.data) as LanyardSocketMessage;

          if (msg.op === 1 && msg.d?.heartbeat_interval) {
            const interval = msg.d.heartbeat_interval;
            ws?.send(
              JSON.stringify({
                op: 2,
                d: { subscribe_to_id: DISCORD_USER_ID },
              })
            );
            heartbeatTimer = setInterval(() => {
              if (ws?.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ op: 3 }));
              }
            }, interval);
          }

          if (
            msg.op === 0 &&
            (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE') &&
            msg.d
          ) {
            setPresence(msg.d);
          }
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onerror = () => {
        if (!fallbackTimer && active) {
          fallbackTimer = setInterval(fetchRest, 30_000);
        }
      };

      ws.onclose = () => {
        if (heartbeatTimer) clearInterval(heartbeatTimer);
        if (!fallbackTimer && active) {
          fallbackTimer = setInterval(fetchRest, 30_000);
        }
      };
    } catch {
      fallbackTimer = setInterval(fetchRest, 30_000);
    }

    return () => {
      active = false;
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      if (fallbackTimer) clearInterval(fallbackTimer);
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  const status: DiscordStatus = presence?.discord_status ?? 'offline';
  const statusInfo = STATUS_META[status];
  const user = presence?.discord_user;
  const displayName = user?.global_name || user?.username || 'Zedd';
  const usernameHandle = user?.username ? `@${user.username}` : DISCORD_USER_ID;

  // Read only custom status and non-Spotify activities (e.g., VS Code, games)
  const activities = presence?.activities ?? [];
  const customStatus = activities.find((a) => a.type === 4);
  const nonSpotifyActivity = activities.find(
    (a) =>
      a.type !== 4 &&
      a.id !== 'spotify:1' &&
      a.name.toLowerCase() !== 'spotify'
  );

  const copyTarget = user?.username ? `${user.username} (${DISCORD_USER_ID})` : DISCORD_USER_ID;

  const handleCopy = async () => {
    if (onCopy) {
      onCopy(user?.username ?? DISCORD_USER_ID, 'Discord');
      return;
    }
    try {
      await navigator.clipboard.writeText(user?.username ?? DISCORD_USER_ID);
      setCopiedLocal(true);
      setTimeout(() => setCopiedLocal(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <GlassCard className="h-full">
      <div className="flex h-full flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <DiscordLogo />
            <p className="text-xs font-semibold uppercase tracking-widest text-white/45">
              Discord
            </p>
          </div>
          <span
            className={[
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
              statusInfo.badgeClass,
            ].join(' ')}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dotClass}`} />
            {statusInfo.label}
          </span>
        </div>

        {/* Avatar + Identity */}
        <div className="flex items-center gap-3.5">
          <div className="relative h-14 w-14 shrink-0">
            <Image
              src={getAvatarUrl(user)}
              alt={`${displayName} Discord avatar`}
              width={56}
              height={56}
              unoptimized
              className="h-14 w-14 rounded-full border border-white/15 object-cover"
            />
            <span
              aria-label={`Status: ${statusInfo.label}`}
              className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-black ${statusInfo.dotClass}`}
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-bold text-white">{displayName}</p>
            <p className="truncate text-xs text-white/45">{usernameHandle}</p>
            {customStatus?.state && (
              <p className="mt-0.5 truncate text-xs text-amber-200/80">
                {customStatus.emoji?.name ? `${customStatus.emoji.name} ` : ''}
                {customStatus.state}
              </p>
            )}
          </div>
        </div>

        {/* Non-Spotify Activity (VS Code, Game, etc.) */}
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
          {nonSpotifyActivity ? (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-300/80">
                Active Now
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold text-white/90">
                {nonSpotifyActivity.name}
              </p>
              {(nonSpotifyActivity.details || nonSpotifyActivity.state) && (
                <p className="mt-0.5 truncate text-xs text-white/50">
                  {[nonSpotifyActivity.details, nonSpotifyActivity.state]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
            </>
          ) : (
            <p className="text-xs text-white/45">
              {status === 'offline'
                ? 'Currently away from keyboard.'
                : 'No game or editor activity right now.'}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <ExternalLink
            href={DISCORD_PROFILE_URL}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-white/85 transition hover:border-white/30 hover:bg-white/[0.1]"
          >
            Open Profile ↗
          </ExternalLink>
          <button
            type="button"
            onClick={handleCopy}
            title={`Copy ${copyTarget}`}
            className="inline-flex items-center justify-center rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-white/70 transition hover:border-white/30 hover:text-white cursor-pointer"
          >
            {copiedLocal ? 'Copied!' : 'Copy ID'}
          </button>
        </div>
      </div>
    </GlassCard>
  );
}
