import { client } from '@/sanity/client';

/**
 * لو الـ slug مش موجود بالظبط، بندور عليه من غير ما نفرق بين الحروف الكبيرة والصغيرة
 * (مثلاً hyde-park-new-cairo ← hyde-park-New-Cairo) ونرجّع الـ slug الحقيقي عشان نحوّل له.
 * redirects في next.config مش بتفرق بين الحروف فبتعمل loop، عشان كده التحويل هنا.
 * بيرجع null لو مفيش تطابق أو فيه أكتر من مستند بنفس الاسم.
 */
export async function findSlugIgnoringCase(type, slug) {
  if (!slug || typeof slug !== 'string') return null;
  try {
    const matches = await client.fetch(
      `*[_type == $type && defined(slug.current) && lower(slug.current) == lower($slug) && !(_id in path("drafts.**"))][0...2].slug.current`,
      { type, slug }
    );
    if (Array.isArray(matches) && matches.length === 1 && matches[0] !== slug) return matches[0];
  } catch (error) {
    // أي مشكلة في البحث = نسيب الصفحة 404 زي ما هي
  }
  return null;
}
