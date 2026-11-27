import Link from 'next/link';
import type { Metadata } from 'next';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { getAllPosts } from '@/lib/mdx';
import { FadeIn } from '@/components/motion';
import { BlogFeed, type FeedPost } from '@/components/blog-feed';

export const metadata: Metadata = {
  title: 'Thoughts & Logs',
  description: 'A chronological Tumblr-style micro-journal of thoughts, scrapbook notes, and build logs.',
};

export default function BlogIndexPage() {
  const posts: FeedPost[] = getAllPosts().map((post) => ({
    slug: post.slug,
    frontmatter: post.frontmatter,
    renderedNode: <MDXRemote source={post.content} />,
  }));

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <FadeIn>
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-white/45 transition hover:text-white/85"
        >
          ← Back to Bento
        </Link>
        <h1 className="text-4xl font-bold tracking-tight text-white">
          Thoughts &amp; Logs
          <span className="bg-gradient-to-r from-amber-400 to-cyan-400 bg-clip-text text-transparent">
            .
          </span>
        </h1>
        <p className="mt-2 text-sm text-white/55">
          A chronological digital scrapbook of late-night thoughts, moods, and engineering logs.
        </p>
      </FadeIn>

      <BlogFeed posts={posts} />
    </main>
  );
}
