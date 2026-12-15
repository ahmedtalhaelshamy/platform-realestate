import { client } from '@/sanity/client';

/**
 * اختيار المشاريع المرتبطة (مشاريع المطور + المقترحة) بشكل متنوع وثابت لكل صفحة.
 * قراءة فقط من Sanity، وبنجيب قائمة المشاريع الخفيفة مرة واحدة ونعيد استخدامها لكل الصفحات.
 */

const POOL_QUERY = `*[_type == "project" && defined(slug.current) && seo.noIndex != true && !(_id in path("drafts.**"))]{
  _id, titleAr, titleEn, price, installments, downPayment,
  isNewLaunch, isReadyToMove, isVerified, projectType,
  "slug": slug.current, mainImage,
  "developerId": developer._ref,
  "districtId": district._ref,
  "locationId": location._ref,
  "developer": developer->{ nameAr, nameEn },
  "location": location->{ nameAr, nameEn },
  "districtData": district->{ nameAr, nameEn }
}`;

const POOL_TTL_MS = 10 * 60 * 1000;
let poolCache = { at: 0, promise: null };

export function getProjectPool() {
  const now = Date.now();
  if (!poolCache.promise || now - poolCache.at > POOL_TTL_MS) {
    poolCache = {
      at: now,
      promise: client.fetch(POOL_QUERY).catch((error) => {
        poolCache = { at: 0, promise: null };
        console.error('Related pool fetch error:', error);
        return [];
      }),
    };
  }
  return poolCache.promise;
}

// هاش ثابت (FNV-1a): نفس الصفحة تطلع دايماً بنفس الاختيار، وصفحات مختلفة بتختار مشاريع مختلفة
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * بياخد أقرب مشاريع في السعر (نافذة بحجم ضعف العدد المطلوب) وبعدين بيرتبها بهاش الـ slug،
 * فالاختيار متقارب في السعر لكن بيتغير من صفحة لصفحة. لو مفيش أسعار بيعتمد على الهاش بس.
 */
export function pickVaried(pool, current, count, salt = '') {
  if (!pool.length || count <= 0) return [];
  if (pool.length <= count) return [...pool];
  const currentPrice = Number(current.price) > 0 ? Number(current.price) : null;
  const scored = pool.map((p) => ({
    p,
    distance: currentPrice && Number(p.price) > 0 ? Math.abs(Math.log(Number(p.price) / currentPrice)) : 99,
    h: hash(`${salt}|${current.slug}|${p.slug}`),
  }));
  scored.sort((a, b) => a.distance - b.distance || a.h - b.h);
  return scored
    .slice(0, Math.min(scored.length, count * 2))
    .sort((a, b) => a.h - b.h)
    .slice(0, count)
    .map((x) => x.p);
}

// بنشيل حقول الربط الداخلية قبل ما نبعت البيانات للمكونات
const clean = ({ developerId, districtId, locationId, ...rest }) => rest;

/**
 * @param current  { _id, slug, price, developerId, districtId, locationId }
 * @returns { developerProjects (حتى 6), similarProjects (حتى 8) }
 */
export async function getRelatedPicks(current, { developerCount = 4, similarCount = 6 } = {}) {
  const pool = (await getProjectPool()).filter((p) => p._id !== current._id && p.slug !== current.slug);

  const developerProjects = current.developerId
    ? pickVaried(pool.filter((p) => p.developerId === current.developerId), current, developerCount, 'dev')
    : [];
  const usedIds = new Set(developerProjects.map((p) => p._id));
  const rest = pool.filter((p) => !usedIds.has(p._id));

  // المقترحة: نفس الحي أولاً، بعدها نفس المنطقة (ده كمان الاحتياطي لو مفيش حي)، وأخيراً أقرب سعر في الموقع كله
  const similar = [];
  const tiers = [
    current.districtId && rest.filter((p) => p.districtId === current.districtId),
    current.locationId && rest.filter((p) => p.locationId === current.locationId),
    rest,
  ];
  for (const tier of tiers) {
    if (!tier || similar.length >= similarCount) continue;
    const taken = new Set(similar.map((p) => p._id));
    similar.push(...pickVaried(tier.filter((p) => !taken.has(p._id)), current, similarCount - similar.length, 'sim'));
  }

  return {
    developerProjects: developerProjects.map(clean),
    similarProjects: similar.map(clean),
  };
}
