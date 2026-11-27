'use client';

import React from 'react';
import { motion, type Variants } from 'framer-motion';
import type { ReactNode, HTMLAttributes } from 'react';

// ── Shared variants ──────────────────────────────────────────

const fadeInVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const staggerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
};

// ── FadeIn ────────────────────────────────────────────────────

interface FadeInProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  delay?: number;
  as?: keyof React.JSX.IntrinsicElements;
}

export function FadeIn({ children, delay = 0, className, ...rest }: FadeInProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={{
        hidden: fadeInVariants.hidden,
        visible: {
          ...fadeInVariants.visible,
          transition: {
            ...(fadeInVariants.visible as { transition: object }).transition,
            delay,
          },
        },
      }}
      className={className}
      {...(rest as object)}
    >
      {children}
    </motion.div>
  );
}

// ── StaggerContainer ──────────────────────────────────────────

interface StaggerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function StaggerContainer({ children, className, ...rest }: StaggerProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={staggerVariants}
      className={className}
      {...(rest as object)}
    >
      {children}
    </motion.div>
  );
}

// ── StaggerItem — use inside StaggerContainer ─────────────────

export function StaggerItem({ children, className, ...rest }: StaggerProps) {
  return (
    <motion.div variants={fadeInVariants} className={className} {...(rest as object)}>
      {children}
    </motion.div>
  );
}

// ── GlassCard — frosted hover-lift card wrapper ───────────────

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  noPad?: boolean;
}

export function GlassCard({ children, className = '', noPad = false, ...rest }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{
        y: -4,
        boxShadow: '0 0 0 1px rgba(255,255,255,0.14), 0 20px 60px rgba(0,0,0,0.5)',
        transition: { type: 'spring', stiffness: 300, damping: 24 },
      }}
      className={[
        'relative overflow-hidden rounded-2xl',
        'bg-white/[0.03] backdrop-blur-xl',
        'border border-white/10',
        'transition-colors duration-300',
        noPad ? '' : 'p-6',
        className,
      ].join(' ')}
      {...(rest as object)}
    >
      {children}
    </motion.div>
  );
}

// ── ExternalLink — enforces security attrs ────────────────────

interface ExternalLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
}

export function ExternalLink({ children, href, className, ...rest }: ExternalLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      {...rest}
    >
      {children}
    </a>
  );
}
