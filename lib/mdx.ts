import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

// ── Types ─────────────────────────────────────────────────────

export type PostType = 'thought' | 'article';

export interface PostFrontmatter {
  type: PostType;
  title?: string;
  date: string; // ISO 8601 e.g. "2026-11-27"
  summary: string;
  tags: string[];
  mood?: string;
  image?: string; // Safe path inside /scrapbook/
  draft?: boolean;
}

export interface Post {
  slug: string;
  frontmatter: PostFrontmatter;
  content: string;
}

// ── Paths ─────────────────────────────────────────────────────

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');

// ── Validation — prevents path traversal ──────────────────────

const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidSlug(slug: string): boolean {
  return SAFE_SLUG_RE.test(slug) && !slug.includes('.') && !slug.includes('/');
}

function sanitizeScrapbookImage(image: unknown): string | undefined {
  if (typeof image !== 'string') return undefined;
  const trimmed = image.trim();
  if (!trimmed.startsWith('/scrapbook/') || trimmed.includes('..')) {
    return undefined;
  }
  return trimmed;
}

function normalizePostType(rawType: unknown): PostType {
  return rawType === 'thought' ? 'thought' : 'article';
}

// ── Helpers ───────────────────────────────────────────────────

function parseMdx(slug: string): Post | null {
  const filePath = path.join(BLOG_DIR, `${slug}.mdx`);

  // Double-check resolved path stays inside BLOG_DIR (extra guard)
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(path.resolve(BLOG_DIR))) return null;

  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(raw);

  const type = normalizePostType(data.type);
  const title =
    typeof data.title === 'string' && data.title.trim().length > 0
      ? data.title.trim()
      : undefined;

  const summary =
    typeof data.summary === 'string' && data.summary.trim().length > 0
      ? data.summary.trim()
      : content
          .replace(/[#>*`_\[\]]/g, '')
          .trim()
          .slice(0, 160);

  return {
    slug,
    frontmatter: {
      type,
      title,
      date: typeof data.date === 'string' ? data.date : new Date().toISOString().slice(0, 10),
      summary,
      tags: Array.isArray(data.tags) ? data.tags.filter((t): t is string => typeof t === 'string') : [],
      mood: typeof data.mood === 'string' && data.mood.trim() ? data.mood.trim() : undefined,
      image: sanitizeScrapbookImage(data.image),
      draft: Boolean(data.draft),
    },
    content,
  };
}

// ── Public API ────────────────────────────────────────────────

/** Returns all published posts (thoughts & articles) sorted newest-first. */
export function getAllPosts(): Post[] {
  if (!fs.existsSync(BLOG_DIR)) return [];

  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.replace(/\.mdx$/, ''))
    .filter(isValidSlug)
    .map(parseMdx)
    .filter((p): p is Post => p !== null && !p.frontmatter.draft)
    .sort((a, b) => (a.frontmatter.date < b.frontmatter.date ? 1 : -1));
}

/** Returns the single newest thought (or newest post if no thoughts exist). */
export function getLatestThought(): Post | null {
  const posts = getAllPosts();
  return posts.find((p) => p.frontmatter.type === 'thought') ?? posts[0] ?? null;
}

/** Returns a single post by slug, or null if not found / invalid. */
export function getPostBySlug(slug: string): Post | null {
  if (!isValidSlug(slug)) return null;
  return parseMdx(slug);
}
