import { NextResponse } from 'next/server';
import { getPublicRepos } from '@/lib/github';

/** The edge keeps a good answer for an hour. An empty one means GitHub did not respond, and is never kept. */
export async function GET() {
  const repositories = await getPublicRepos();
  if (!repositories.length) return NextResponse.json({ repositories, total: 0 }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  return NextResponse.json({ repositories, total: repositories.length }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=600' } });
}
