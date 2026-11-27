import { MDXRemote } from 'next-mdx-remote/rsc';
import { getAllPosts, getLatestThought } from '@/lib/mdx';
import { HomeClient } from '@/components/home-client';

export default function HomePage() {
  const recentPosts = getAllPosts().slice(0, 3);
  const latestThought = getLatestThought();
  const latestThoughtNode = latestThought ? (
    <MDXRemote source={latestThought.content} />
  ) : null;

  return (
    <HomeClient
      recentPosts={recentPosts}
      latestThought={latestThought}
      latestThoughtNode={latestThoughtNode}
    />
  );
}
