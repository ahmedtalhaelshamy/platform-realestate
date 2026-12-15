'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { urlFor } from '@/sanity/client'; 
import { filterImages } from '@/sanity/hasImage';
import dynamic from 'next/dynamic';
import { LazyMotion, m } from 'framer-motion';
import { Maximize2 } from 'lucide-react';

const ProjectGalleryLightbox = dynamic(() => import('./ProjectGalleryLightbox'));
// ميزات الأنيميشن (domAnimation) بتتحمّل async بعد أول رسم
const loadMotionFeatures = () => import('framer-motion').then((mod) => mod.domAnimation);

/**
 * 🎨 ProjectGallery - 2026 Ultra-Responsive Edition
 * تم إزالة unoptimized لضمان عمل Bunny.net CDN Loader
 */
export default function ProjectGallery({ images: rawImages = [], projectName = "Property", lang = 'ar' }) {
  // تجاهل أي صورة بدون asset حتى لا تُسقط الصفحة
  const images = filterImages(rawImages);
  const [index, setIndex] = useState(null);
  const isArabic = lang === 'ar';

  useEffect(() => {
    if (index !== null) {
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setIndex(null);
        if (e.key === 'ArrowRight') isArabic ? prev() : next();
        if (e.key === 'ArrowLeft') isArabic ? next() : prev();
      };
      window.addEventListener('keydown', handleKeyDown);
      
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        window.scrollTo(0, scrollY);
      };
    }
  }, [index, isArabic]);

  const next = useCallback((e) => { 
    e?.stopPropagation(); 
    setIndex((prevIndex) => (prevIndex + 1) % images.length); 
  }, [images.length]);

  const prev = useCallback((e) => { 
    e?.stopPropagation(); 
    setIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length); 
  }, [images.length]);

  if (!images || images.length === 0) return null;

  const handleDragEnd = (event, info) => {
    const threshold = 70;
    if (info.offset.y > 100) setIndex(null);
    else if (info.offset.x < -threshold) isArabic ? prev() : next();
    else if (info.offset.x > threshold) isArabic ? next() : prev();
  };

  return (
    <section className="w-full bg-white py-12 px-4 md:px-8 select-none" aria-label={isArabic ? 'معرض صور المشروع' : 'Project Visual Gallery'}>
      <div className="max-w-7xl mx-auto" dir={isArabic ? 'rtl' : 'ltr'}>
        
        <LazyMotion features={loadMotionFeatures} strict>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 auto-rows-[160px] md:auto-rows-[240px]">
          {images.map((img, i) => (
            <m.div 
              key={img._key || i} 
              role="button"
              tabIndex={0}
              aria-label={isArabic ? `عرض الصورة ${i + 1}` : `View property image ${i + 1}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setIndex(i)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIndex(i); } }}
              className={`relative rounded-3xl md:rounded-[3rem] overflow-hidden cursor-pointer bg-slate-100 shadow-sm hover:shadow-premium transition-all duration-500 group outline-none focus-visible:ring-4 focus-visible:ring-brand-red focus-visible:ring-offset-2
                ${i === 0 ? 'col-span-2 row-span-2' : ''} 
                ${i === 1 ? 'md:col-span-2 md:row-span-1' : ''}`}
            >
              {/* 🚀 تم إزالة unoptimized ليعمل الـ Bunny Loader */}
              <Image 
                src={urlFor(img).url()} 
                alt={`${projectName} architectural detail ${i + 1}`} 
                fill 
                sizes={i === 0 
                  ? "(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 800px" 
                  : "(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 400px"
                }
                className="object-cover group-hover:scale-110 transition-transform duration-[2s] ease-out will-change-transform"
              />
              
              <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px] pointer-events-none">
                  <div className="bg-white/20 p-4 rounded-full backdrop-blur-md border border-white/30">
                    <Maximize2 className="text-white" size={24} />
                  </div>
              </div>
            </m.div>
          ))}
        </div>
        </LazyMotion>
      </div>

      {index !== null && (
        <ProjectGalleryLightbox
          index={index} setIndex={setIndex} images={images} projectName={projectName}
          isArabic={isArabic} next={next} prev={prev} handleDragEnd={handleDragEnd}
        />
      )}
    </section>
  );
}