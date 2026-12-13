import { NextResponse } from 'next/server';
import { searchIndex } from '@/lib/searchIndex';

/**
 * 🔎 بحث على السيرفر (قراءة فقط).
 * GET /api/search/?q=كلمة  ← نتائج مطابقة، ومن غير q ← اقتراحات مبدئية.
 * الفهرس نفسه متخزن ساعة، والرد بيتخزن في الـ CDN بعد أول طلب لنفس الكلمة.
 */
export async function GET(request) {
  const q = (request.nextUrl.searchParams.get('q') || '').slice(0, 80);
  try {
    const results = await searchIndex(q);
    return NextResponse.json(results, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
    });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { projects: [], developers: [], districts: [], areas: [] },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
