import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { MDXRemote } from 'next-mdx-remote/rsc';
import Link from 'next/link';
import Image from 'next/image';
import { getPostBySlug, getAllPosts, isValidSlug } from '@/lib/mdx';

// ── Static params ─────────────────────────────────────────────

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

// ── Metadata ──────────────────────────────────────────────────

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: 'Not Found' };
  return {
    title: post.frontmatter.title ?? `Thought (${post.frontmatter.date})`,
    description: post.frontmatter.summary,
  };
}

// ── Page ──────────────────────────────────────────────────────

export default async function BlogPostPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  // ── Security: validate slug before touching filesystem ───────
  if (!isValidSlug(slug)) notFound();

  const post = getPostBySlug(slug);
  if (!post) notFound();

  const isThought = post.frontmatter.type === 'thought';

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      {/* Back link */}
      <Link
        href="/blog"
        className="mb-10 inline-flex items-center gap-1.5 text-sm text-white/45 transition hover:text-white/85"
      >
        ← All thoughts &amp; logs
      </Link>

      {/* Header */}
      <header className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2.5 text-xs text-white/40">
          <span
            className={[
              'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
              isThought
                ? 'border-amber-400/30 bg-amber-400/10 text-amber-300'
                : 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300',
            ].join(' ')}
          >
            {isThought ? 'Thought' : 'Log'}
          </span>
          <time dateTime={post.frontmatter.date} className="tabular-nums">
            {post.frontmatter.date}
          </time>
          {post.frontmatter.mood && (
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-white/65">
              mood: {post.frontmatter.mood}
            </span>
          )}
          {post.frontmatter.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-white/50"
            >
              #{tag}
            </span>
          ))}
        </div>

        {post.frontmatter.title && (
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            {post.frontmatter.title}
          </h1>
        )}

        {post.frontmatter.title && post.frontmatter.summary && (
          <p className="mt-3 text-white/55">{post.frontmatter.summary}</p>
        )}
      </header>

      {/* Optional scrapbook image */}
      {post.frontmatter.image && (
        <div className="relative mb-8 h-64 w-full overflow-hidden rounded-2xl border border-white/10 sm:h-80">
          <Image
            src={post.frontmatter.image}
            alt={post.frontmatter.title ?? 'Scrapbook entry'}
            fill
            className="object-cover"
          />
        </div>
      )}

      {/* Article */}
      <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl sm:p-8">
        <div className="prose-dark">
          <MDXRemote source={post.content} />
        </div>
      </article>

      {/* Footer */}
      <div className="mt-10 flex justify-between text-sm text-white/40">
        <Link href="/blog" className="transition hover:text-white/85">
          ← Back to feed
        </Link>
        <Link href="/" className="transition hover:text-white/85">
          Home Bento →
        </Link>
      </div>
    </main>
  );
}
