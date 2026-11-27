'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  GlassCard,
  ExternalLink,
  StaggerContainer,
  StaggerItem,
} from '@/components/motion';
import { JamshedpurWeatherBadge } from '@/components/weather-atmosphere';
import { DiscordCard } from '@/components/discord-card';
import { SpotifyCard } from '@/components/spotify-card';
import {
  CURRENTLY_INTO,
  GITHUB_PROFILE_URL,
  GITHUB_USERNAME,
  INSTAGRAM_HANDLE,
  INSTAGRAM_PROFILE_URL,
  LINKEDIN_PROFILE_URL,
  PROJECTS,
  SCRAPBOOK_PHOTOS,
} from '@/data/scrapbook';
import type { Post } from '@/lib/mdx';

// ── Icons (inline SVG, zero external deps) ────────────────────

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M12 2C6.477 2 2 6.484 2 12.021c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.482 0-.237-.009-.868-.014-1.703-2.782.605-3.369-1.342-3.369-1.342-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.004.07 1.532 1.032 1.532 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.112-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.026 2.747-1.026.546 1.378.202 2.397.1 2.65.64.7 1.028 1.595 1.028 2.688 0 3.848-2.338 4.695-4.566 4.942.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.197 22 16.444 22 12.021 22 6.484 17.523 2 12 2z" />
    </svg>
  );
}
function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 23.2 23.227 23.2 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}
function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm9.65 1.4a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z" />
    </svg>
  );
}
function EmailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
    </svg>
  );
}

// ── Copy-to-clipboard toast ───────────────────────────────────

function useClipboardToast() {
  const [toast, setToast] = useState<string | null>(null);

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast(`${label} copied!`);
      setTimeout(() => setToast(null), 2500);
    } catch {
      setToast('Copy failed — try manually');
      setTimeout(() => setToast(null), 2500);
    }
  };

  return { toast, copy };
}

// ── Sub-components ────────────────────────────────────────────

function StatusBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      Open to Software &amp; Python/AI Internships
    </span>
  );
}

interface SocialTileProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  handle: string;
  onClick?: () => void;
  asButton?: boolean;
}

function SocialTile({ href, icon, label, handle, onClick, asButton }: SocialTileProps) {
  const inner = (
    <div className="flex flex-col gap-2 p-4 text-left">
      <div className="flex items-center justify-between">
        <span className="text-white/60">{icon}</span>
        <span className="text-[10px] uppercase tracking-widest text-white/30">
          {asButton ? 'Copy' : '↗'}
        </span>
      </div>
      <p className="text-sm font-semibold text-white/90">{label}</p>
      <p className="truncate text-xs text-white/40">{handle}</p>
    </div>
  );

  const baseClass =
    'block w-full rounded-xl border border-white/10 bg-white/[0.03] transition-all duration-200 hover:border-white/20 hover:bg-white/[0.07] active:scale-95 cursor-pointer';

  if (asButton) {
    return (
      <button type="button" onClick={onClick} className={baseClass} aria-label={`Copy ${label}`}>
        {inner}
      </button>
    );
  }

  return (
    <ExternalLink href={href} className={baseClass} aria-label={label}>
      {inner}
    </ExternalLink>
  );
}

// ── Main page component ───────────────────────────────────────

interface HomeClientProps {
  recentPosts: Post[];
  latestThought: Post | null;
  latestThoughtNode: ReactNode;
}

export function HomeClient({
  recentPosts,
  latestThought,
  latestThoughtNode,
}: HomeClientProps) {
  const { toast, copy } = useClipboardToast();
  const featuredProject = PROJECTS.find((p) => p.featured) ?? PROJECTS[0];

  return (
    <>
      {toast && <div className="toast">{toast}</div>}

      <main className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <StaggerContainer className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {/* ── Hero / About Me ──────────────────────────────────────── */}
          <StaggerItem className="sm:col-span-2 lg:col-span-2">
            <GlassCard className="h-full">
              <div className="flex h-full flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge />
                  <JamshedpurWeatherBadge />
                </div>

                <div>
                  <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
                    Zedd
                    <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-cyan-400 bg-clip-text text-transparent">
                      .
                    </span>
                  </h1>
                  <p className="mt-1 text-lg font-medium text-white/60">
                    Developer · Creator · Digital Scrapbook
                  </p>
                </div>

                <p className="max-w-prose text-sm leading-relaxed text-white/60">
                  I build things for the web — from performant back-ends to tactile,
                  moody interfaces. Passionate about clean code, Python/AI tooling,
                  and personal corners of the internet that feel alive. Currently
                  looking for my next internship where I can ship real products and
                  keep learning fast.
                </p>

                <div className="mt-auto flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/projects"
                    className="rounded-full bg-white/10 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    Projects →
                  </Link>
                  <Link
                    href="/blog"
                    className="rounded-full border border-white/15 px-5 py-2 text-sm font-semibold text-white/75 transition hover:border-white/30 hover:text-white"
                  >
                    Thoughts &amp; Logs →
                  </Link>
                </div>
              </div>
            </GlassCard>
          </StaggerItem>

          {/* ── Standalone Spotify Music Card ────────────────────────── */}
          <StaggerItem>
            <SpotifyCard />
          </StaggerItem>

          {/* ── Latest Thought (Full Tumblr-style micro-journal card) ── */}
          {latestThought && (
            <StaggerItem className="sm:col-span-2 lg:col-span-2">
              <GlassCard className="h-full">
                <div className="flex h-full flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-widest text-amber-300/85">
                        Latest Thought
                      </span>
                      {latestThought.frontmatter.mood && (
                        <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200/90">
                          mood: {latestThought.frontmatter.mood}
                        </span>
                      )}
                    </div>
                    <time
                      dateTime={latestThought.frontmatter.date}
                      className="text-xs text-white/40 tabular-nums"
                    >
                      {latestThought.frontmatter.date}
                    </time>
                  </div>

                  {latestThought.frontmatter.title && (
                    <h2 className="text-xl font-bold tracking-tight text-white">
                      {latestThought.frontmatter.title}
                    </h2>
                  )}

                  {latestThought.frontmatter.image && (
                    <div className="relative h-48 w-full overflow-hidden rounded-xl border border-white/10">
                      <Image
                        src={latestThought.frontmatter.image}
                        alt={latestThought.frontmatter.title ?? 'Scrapbook thought image'}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="prose-dark text-sm">{latestThoughtNode}</div>

                  {latestThought.frontmatter.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {latestThought.frontmatter.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-white/55"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto border-t border-white/10 pt-3">
                    <Link
                      href="/blog"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300/90 transition hover:text-cyan-200"
                    >
                      Show more / All thoughts →
                    </Link>
                  </div>
                </div>
              </GlassCard>
            </StaggerItem>
          )}

          {/* ── Standalone Live Discord Card ─────────────────────────── */}
          <StaggerItem>
            <DiscordCard onCopy={copy} />
          </StaggerItem>

          {/* ── Socials grid ─────────────────────────────────────────── */}
          <StaggerItem className="sm:col-span-2 lg:col-span-1">
            <GlassCard className="h-full">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/40">
                Find me on
              </p>
              <div className="grid grid-cols-2 gap-2">
                <SocialTile
                  href={GITHUB_PROFILE_URL}
                  icon={<GitHubIcon />}
                  label="GitHub"
                  handle={`@${GITHUB_USERNAME}`}
                />
                <SocialTile
                  href={LINKEDIN_PROFILE_URL}
                  icon={<LinkedInIcon />}
                  label="LinkedIn"
                  handle="Zumair Firoz"
                />
                <SocialTile
                  href={INSTAGRAM_PROFILE_URL}
                  icon={<InstagramIcon />}
                  label="Instagram"
                  handle={INSTAGRAM_HANDLE}
                />
                <SocialTile
                  href="mailto:you@example.com"
                  icon={<EmailIcon />}
                  label="Email"
                  handle="Click to copy"
                  asButton
                  onClick={() => copy('you@example.com', 'Email')}
                />
              </div>
            </GlassCard>
          </StaggerItem>

          {/* ── GitHub activity embed ────────────────────────────────── */}
          <StaggerItem className="sm:col-span-2 lg:col-span-2">
            <GlassCard noPad className="h-full">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-white/40">
                  GitHub Activity
                </p>
                <ExternalLink
                  href={GITHUB_PROFILE_URL}
                  className="text-xs font-medium text-cyan-300/80 transition hover:text-cyan-200"
                >
                  @{GITHUB_USERNAME} ↗
                </ExternalLink>
              </div>
              <div className="p-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://github-readme-stats.vercel.app/api?username=${GITHUB_USERNAME}&show_icons=true&theme=transparent&hide_border=true&title_color=f59e0b&text_color=9ca3af&icon_color=06b6d4`}
                  alt="GitHub stats for ZedD004"
                  className="w-full"
                  loading="lazy"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://github-readme-streak-stats.herokuapp.com?user=${GITHUB_USERNAME}&theme=transparent&hide_border=true&ring=f59e0b&fire=06b6d4&currStreakLabel=f59e0b`}
                  alt="GitHub streak for ZedD004"
                  className="mt-3 w-full"
                  loading="lazy"
                />
              </div>
            </GlassCard>
          </StaggerItem>

          {/* ── Currently Into status notes ──────────────────────────── */}
          <StaggerItem>
            <GlassCard className="h-full">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/40">
                Currently Into
              </p>
              <div className="flex flex-col gap-2.5">
                {CURRENTLY_INTO.map((item) => (
                  <div
                    key={item.category}
                    className="rounded-xl border border-white/10 bg-white/[0.02] p-3"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-300/80">
                      {item.category}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-white/90">
                      {item.label}
                    </p>
                    <p className="text-xs text-white/45">{item.detail}</p>
                  </div>
                ))}
              </div>
            </GlassCard>
          </StaggerItem>

          {/* ── Scrapbook photo cards ────────────────────────────────── */}
          {SCRAPBOOK_PHOTOS.map((photo) => (
            <StaggerItem key={photo.id}>
              <GlassCard noPad className="group h-full">
                <div className="relative h-48 w-full overflow-hidden border-b border-white/10">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between text-[11px] text-white/40">
                    <span>{photo.location}</span>
                    <span>{photo.date}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-white/85">
                    {photo.caption}
                  </p>
                </div>
              </GlassCard>
            </StaggerItem>
          ))}

          {/* ── Recent entries ───────────────────────────────────────── */}
          <StaggerItem className="sm:col-span-2 lg:col-span-3">
            <GlassCard>
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-widest text-white/40">
                  Recent Entries
                </p>
                <Link
                  href="/blog"
                  className="text-xs text-cyan-400/80 transition-colors hover:text-cyan-300"
                >
                  All posts →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {recentPosts.length === 0 ? (
                  <p className="text-sm text-white/40">No entries yet — check back soon.</p>
                ) : (
                  recentPosts.map((post) => (
                    <Link
                      key={post.slug}
                      href={`/blog/${post.slug}`}
                      className="group flex flex-col gap-1 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 transition-all hover:border-white/20 hover:bg-white/[0.06]"
                    >
                      <div className="flex items-center justify-between text-xs text-white/35">
                        <span className="flex items-center gap-2">
                          <span>{post.frontmatter.date}</span>
                          <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white/50">
                            {post.frontmatter.type === 'thought' ? 'Thought' : 'Log'}
                          </span>
                        </span>
                        <span className="text-white/30 transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white/90">
                        {post.frontmatter.title ?? 'Micro-journal entry'}
                      </p>
                      <p className="text-xs leading-relaxed text-white/50 line-clamp-2">
                        {post.frontmatter.summary}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </GlassCard>
          </StaggerItem>

          {/* ── Featured project ─────────────────────────────────────── */}
          {featuredProject && (
            <StaggerItem className="sm:col-span-2 lg:col-span-3">
              <GlassCard>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400/80">
                        {featuredProject.tag}
                      </span>
                      <Link
                        href="/projects"
                        className="text-xs text-white/40 underline-offset-4 hover:text-white/80 hover:underline"
                      >
                        All projects →
                      </Link>
                    </div>
                    <h2 className="mt-1 text-2xl font-bold text-white">
                      {featuredProject.title}
                    </h2>
                    <p className="mt-1 max-w-xl text-sm text-white/55">
                      {featuredProject.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {featuredProject.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-0.5 text-xs text-white/60"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-3">
                    <ExternalLink
                      href={featuredProject.githubUrl}
                      className="rounded-full border border-white/15 px-5 py-2 text-sm font-semibold text-white/75 transition hover:border-white/30 hover:text-white"
                    >
                      GitHub ↗
                    </ExternalLink>
                    {featuredProject.liveUrl && (
                      <ExternalLink
                        href={featuredProject.liveUrl}
                        className="rounded-full bg-white/10 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                      >
                        Live Demo ↗
                      </ExternalLink>
                    )}
                  </div>
                </div>
              </GlassCard>
            </StaggerItem>
          )}

        </StaggerContainer>
      </main>
    </>
  );
}
