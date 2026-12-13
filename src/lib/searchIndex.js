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
      _id, nameAr, nameEn, "slug": slug.current
    },
    "areas": *[_type == "location" && defined(slug.current) && !(_id in path("drafts.**"))] | order(order asc){
      _id, nameAr, nameEn, "slug": slug.current
    }
  }`;
  return client.fetch(query);
};

export const getSearchIndex = unstable_cache(fetchIndex, ['search-index-v1'], { revalidate: 3600 });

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

  return {
    projects: index.projects.filter((p) => has(p.titleAr, p.titleEn, p.districtNameAr, p.districtNameEn)).slice(0, SECTION_LIMIT),
    developers: index.developers.filter((d) => has(d.nameAr, d.nameEn)).slice(0, SECTION_LIMIT),
    districts: index.districts.filter((d) => has(d.nameAr, d.nameEn)).slice(0, SECTION_LIMIT),
    areas: index.areas.filter((a) => has(a.nameAr, a.nameEn)).slice(0, SECTION_LIMIT),
  };
}
