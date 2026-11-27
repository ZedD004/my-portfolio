export interface ScrapbookPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  location: string;
  date: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  tag: string;
  description: string;
  stack: string[];
  githubUrl: string;
  liveUrl?: string;
  featured?: boolean;
}

export interface CurrentlyIntoItem {
  category: 'Building' | 'Reading' | 'Listening' | 'Exploring';
  label: string;
  detail: string;
}

export interface MediaEmbedConfig {
  label: string;
  title: string;
  src: string;
}

export const GITHUB_USERNAME = 'ZedD004';
export const GITHUB_PROFILE_URL = 'https://github.com/ZedD004';
export const LINKEDIN_PROFILE_URL =
  'https://www.linkedin.com/in/zumair-firoz-727178355/';
export const INSTAGRAM_HANDLE = '@ig_zumair';
export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/ig_zumair/';
export const SPOTIFY_PROFILE_URL =
  'https://open.spotify.com/user/31s7pmo4exfpllculrdumd7urrcm';

export const SCRAPBOOK_PHOTOS: ScrapbookPhoto[] = [
  {
    id: 'steel-city-dusk',
    src: '/scrapbook/jubilee-dusk.svg',
    alt: 'Warm amber and electric cyan dusk over Jamshedpur skyline',
    caption: 'Dusk reflections & warm streetlights.',
    location: 'Jamshedpur, IN',
    date: 'Nov 2026',
  },
  {
    id: 'desk-setup',
    src: '/scrapbook/midnight-desk.svg',
    alt: 'Minimal dark workspace aesthetic with terminal glow',
    caption: 'Midnight terminal sessions & black coffee.',
    location: 'Desk Log',
    date: 'Nov 2026',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'project-alpha',
    title: 'Project Alpha',
    tag: 'Featured Project',
    description:
      'An AI-assisted email triage and NLP classification pipeline paired with a real-time dark-glass dashboard for sorting high-volume threads cleanly.',
    stack: ['Python', 'Next.js', 'TypeScript', 'NLP'],
    githubUrl: `https://github.com/${GITHUB_USERNAME}`,
    liveUrl: 'https://project-alpha.demo.com',
    featured: true,
  },
  {
    id: 'weather-mirror',
    title: 'Atmosphere Mirror',
    tag: 'Creative Tech',
    description:
      'A weather-reactive canvas engine that pairs Open-Meteo telemetry with hardware-accelerated CSS radial mesh reflections.',
    stack: ['TypeScript', 'HTML5 Canvas', 'Open-Meteo'],
    githubUrl: `https://github.com/${GITHUB_USERNAME}`,
  },
  {
    id: 'micro-mdx',
    title: 'Tumblr-Style MDX Engine',
    tag: 'Web Tooling',
    description:
      'Zero-database static micro-journal parser with strict path-traversal protection and dual Thought/Log filtering.',
    stack: ['Next.js', 'MDX', 'gray-matter'],
    githubUrl: `https://github.com/${GITHUB_USERNAME}`,
  },
];

export const CURRENTLY_INTO: CurrentlyIntoItem[] = [
  {
    category: 'Building',
    label: 'NLP & Local AI Workflows',
    detail: 'Fast Python pipelines + clean TypeScript interfaces',
  },
  {
    category: 'Listening',
    label: 'Late-Night Ambient & Synth',
    detail: 'Soundtracks for deep focus sessions',
  },
  {
    category: 'Reading',
    label: 'Designing Data-Intensive Apps',
    detail: 'Systems craft, storage internals, reliability',
  },
  {
    category: 'Exploring',
    label: 'Interactive Shaders & Motion',
    detail: 'Making dark UIs feel tactile without bloat',
  },
];

export const SPOTIFY_EMBED: MediaEmbedConfig = {
  label: 'Now Playing',
  title: 'Spotify Playlist',
  src: 'https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M?utm_source=generator&theme=0',
};
