'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FadeIn } from '@/components/motion';
import type { PostFrontmatter } from '@/lib/mdx';

export interface FeedPost {
  slug: string;
  frontmatter: PostFrontmatter;
  renderedNode: ReactNode;
}

type FilterOption = 'all' | 'thought' | 'article';

const FILTER_PILLS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'thought', label: 'Thoughts' },
  { id: 'article', label: 'Logs' },
];

export function BlogFeed({ posts }: { posts: FeedPost[] }) {
  const [filter, setFilter] = useState<FilterOption>('all');

  const filtered =
    filter === 'all'
      ? posts
      : posts.filter((post) => post.frontmatter.type === filter);

  return (
    <div>
      {/* Filter pills */}
      <div
        role="tablist"
        aria-label="Filter entries"
        className="mt-8 flex flex-wrap gap-2"
      >
        {FILTER_PILLS.map((pill) => {
          const active = filter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(pill.id)}
              className={[
                'rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                active
                  ? 'border border-amber-400/40 bg-amber-400/15 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
                  : 'border border-white/10 bg-white/[0.03] text-white/55 hover:border-white/25 hover:text-white',
              ].join(' ')}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Chronological Tumblr-style feed */}
      <div className="mt-8 flex flex-col gap-5">
        {filtered.length === 0 && (
          <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/45 backdrop-blur-xl">
            Nothing here yet — check back soon.
          </p>
        )}

        {filtered.map((post, i) => {
          const isThought = post.frontmatter.type === 'thought';

          return (
            <FadeIn key={post.slug} delay={i * 0.05}>
              <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.05]">
                {/* Meta bar */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={[
                        'rounded-full border px-2.5 py-0.5 font-semibold uppercase tracking-wider text-[10px]',
                        isThought
                          ? 'border-amber-400/30 bg-amber-400/10 text-amber-300'
                          : 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300',
                      ].join(' ')}
                    >
                      {isThought ? 'Thought' : 'Log'}
                    </span>

                    {post.frontmatter.mood && (
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-white/65">
                        mood: {post.frontmatter.mood}
                      </span>
                    )}
                  </div>

                  <time
                    dateTime={post.frontmatter.date}
                    className="text-xs text-white/40 tabular-nums"
                  >
                    {post.frontmatter.date}
                  </time>
                </div>

                {/* Optional title */}
                {post.frontmatter.title && (
                  <h2 className="mb-2 text-xl font-bold tracking-tight text-white">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="transition hover:text-cyan-300"
                    >
                      {post.frontmatter.title}
                    </Link>
                  </h2>
                )}

                {/* Optional scrapbook image */}
                {post.frontmatter.image && (
                  <div className="relative mb-4 h-56 w-full overflow-hidden rounded-xl border border-white/10">
                    <Image
                      src={post.frontmatter.image}
                      alt={post.frontmatter.title ?? 'Scrapbook entry'}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}

                {/* Thought: full inline Tumblr-style body; Log: concise summary */}
                {isThought ? (
                  <div className="prose-dark text-sm">{post.renderedNode}</div>
                ) : (
                  <p className="text-sm leading-relaxed text-white/60">
                    {post.frontmatter.summary}
                  </p>
                )}

                {/* Footer tags + permalink */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {post.frontmatter.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-white/55"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={`/blog/${post.slug}`}
                    className="text-xs font-semibold text-cyan-300/85 transition hover:text-cyan-200"
                  >
                    {isThought ? 'Permalink →' : 'Read log →'}
                  </Link>
                </div>
              </article>
            </FadeIn>
          );
        })}
      </div>
    </div>
  );
}
