import Link from 'next/link';
import type { Metadata } from 'next';
import { PROJECTS } from '@/data/scrapbook';
import { ExternalLink, FadeIn, GlassCard } from '@/components/motion';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Selected software, AI/NLP, and creative web engineering work.',
};

export default function ProjectsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6">
      <FadeIn>
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-white/45 transition hover:text-white/85"
        >
          ← Back to Bento
        </Link>
        <h1 className="text-4xl font-bold tracking-tight text-white">
          Projects
          <span className="bg-gradient-to-r from-amber-400 to-cyan-400 bg-clip-text text-transparent">
            .
          </span>
        </h1>
        <p className="mt-2 text-sm text-white/55">
          Things I&apos;ve built, broken, refactored, and shipped.
        </p>
      </FadeIn>

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
        {PROJECTS.map((project, i) => (
          <FadeIn key={project.id} delay={i * 0.06}>
            <GlassCard className="flex h-full flex-col gap-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400/80">
                {project.tag}
              </span>
              <h2 className="text-xl font-bold text-white">{project.title}</h2>
              <p className="flex-1 text-sm leading-relaxed text-white/55">
                {project.description}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-white/60"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-2 flex gap-3 pt-2">
                <ExternalLink
                  href={project.githubUrl}
                  className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold text-white/75 transition hover:border-white/30 hover:text-white"
                >
                  GitHub ↗
                </ExternalLink>
                {project.liveUrl && (
                  <ExternalLink
                    href={project.liveUrl}
                    className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
                  >
                    Live Demo ↗
                  </ExternalLink>
                )}
              </div>
            </GlassCard>
          </FadeIn>
        ))}
      </div>
    </main>
  );
}
