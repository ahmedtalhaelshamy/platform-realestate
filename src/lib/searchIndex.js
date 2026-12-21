import { unstable_cache } from 'next/cache';
import { client } from '@/sanity/client';

/**
 * فهرس البحث الخفيف (مشاريع / مطورين / أحياء / مناطق) — قراءة فقط من Sanity.
 * بيتخزن في الـ Data Cache لمدة ساعة، فالبحث بيتم على السيرفر ومحدش بيجيب بيانات Sanity من المتصفح.
 */
const fetchIndex = async () => {
  const query = `{
    "projects": *[_type == "project" && defined(slug.current) && !(_id in path("drafts.**"))] | order(isFeatured desc, _createdAt desc){
      _id, titleAr, titleEn, "slug": slug.current, projectType, mainImage,
      "districtNameAr": district->nameAr,
      "districtNameEn": district->nameEn
    },
    "developers": *[_type == "developer" && defined(slug.current) && !(_id in path("drafts.**"))] | order(_createdAt desc){
      _id, nameAr, nameEn, "slug": slug.current, logo,
      "projectsCount": count(*[_type == "project" && references(^._id) && !(_id in path("drafts.**"))])
    },
    "districts": *[_type == "district" && defined(slug.current) && !(_id in path("drafts.**"))] | order(_createdAt desc){
      _id, nameAr, nameEn, "slug": slug.current,
      "projectsCount": count(*[_type == "project" && references(^._id) && !(_id in path("drafts.**"))])
    },
    "areas": *[_type == "location" && defined(slug.current) && !(_id in path("drafts.**"))] | order(order asc){
      _id, nameAr, nameEn, "slug": slug.current,
      "projectsCount": count(*[_type == "project" && references(^._id) && !(_id in path("drafts.**"))])
    }
  }`;
  return client.fetch(query);
};

export const getSearchIndex = unstable_cache(fetchIndex, ['search-index-v2'], { revalidate: 3600 });

// توحيد الحروف العربية لتجاهل الفروق الدقيقة في الكتابة (نفس منطق الواجهة القديم)
export const normalizeSearch = (text) => {
  if (!text) return '';
  return text.toString().toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ي/g, 'ى');
};

const SECTION_LIMIT = 6;

export async function searchIndex(rawQuery) {
  const index = await getSearchIndex();
  const term = normalizeSearch((rawQuery || '').trim());
  const empty = { projects: [], developers: [], districts: [], areas: [] };
  if (!index) return empty;

  const has = (...values) => values.some((v) => normalizeSearch(v).includes(term));

  // من غير كلمة بحث: اقتراحات مبدئية (أول عناصر كل قسم)
  if (!term) {
    return {
      projects: index.projects.slice(0, SECTION_LIMIT),
      developers: index.developers.slice(0, SECTION_LIMIT),
      districts: index.districts.slice(0, SECTION_LIMIT),
      areas: index.areas.slice(0, SECTION_LIMIT),
    };
  }

  // ترتيب المناطق/المواقع: اسم مطابق تمامًا ثم يبدأ بالكلمة ثم يحتويها، وبعدين الأكثر مشاريع (عشان "التجمع" تجيب التجمع الخامس الأول)
  const rankPlaces = (list) => list
    .filter((x) => has(x.nameAr, x.nameEn))
    .map((x, i) => {
      const names = [x.nameAr, x.nameEn].map((n) => normalizeSearch(n).trim());
      return { x, i, r: names.some((n) => n === term) ? 0 : names.some((n) => n.startsWith(term)) ? 1 : 2 };
    })
    .sort((a, b) => a.r - b.r || (b.x.projectsCount || 0) - (a.x.projectsCount || 0) || a.i - b.i)
    .map((o) => o.x)
    .slice(0, SECTION_LIMIT);

  // المشاريع: اللي الكلمة في اسمها هي نفسها الأول، وبعدها اللي اتطابقت بسبب اسم المنطقة بس
  const ownName = index.projects.filter((p) => has(p.titleAr, p.titleEn));
  const byDistrictOnly = index.projects.filter((p) => !has(p.titleAr, p.titleEn) && has(p.districtNameAr, p.districtNameEn));

  return {
    projects: [...ownName, ...byDistrictOnly].slice(0, SECTION_LIMIT),
    developers: index.developers.filter((d) => has(d.nameAr, d.nameEn)).slice(0, SECTION_LIMIT),
    districts: rankPlaces(index.districts),
    areas: rankPlaces(index.areas),
  };
}
