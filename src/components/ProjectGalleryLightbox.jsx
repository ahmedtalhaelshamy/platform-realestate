'use client';

import Image from 'next/image';
import { urlFor } from '@/sanity/client';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

// Lightbox المعرض: بيتحمّل (مع framer-motion) أول ما المستخدم يفتح صورة بس
export default function ProjectGalleryLightbox({ index, setIndex, images, projectName, isArabic, next, prev, handleDragEnd }) {
  return (
    <AnimatePresence>
        {index !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={isArabic ? 'مستعرض الصور المكبرة' : 'Image Lightbox'}
            dir="ltr" 
            className="fixed inset-0 z-[1000000] bg-black/95 flex flex-col items-center justify-center touch-none backdrop-blur-xl"
          >
            <div className="absolute top-0 w-full p-6 md:p-10 flex justify-between items-center z-[100]">
              <div className="flex items-center gap-4">
                  <div className="bg-white/10 px-4 py-2 rounded-full border border-white/10">
                    <span className="text-white font-mono text-sm tracking-widest">{index + 1} / {images.length}</span>
                  </div>
                  <span className="text-white/60 text-xs font-black uppercase tracking-widest hidden md:block">{projectName}</span>
              </div>
              <button aria-label={isArabic ? "إغلاق المعرض" : "Close gallery"} 
                onClick={() => setIndex(null)} 
                className="w-14 h-14 bg-white text-black rounded-full flex items-center justify-center hover:bg-brand-red hover:text-white transition-all duration-300 shadow-2xl active:scale-90 outline-none"
              >
                <X size={28} />
              </button>
            </div>

            <motion.div
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.5}
              onDragEnd={handleDragEnd}
              className="relative w-full h-full flex items-center justify-center p-4 md:p-20 cursor-grab active:cursor-grabbing"
            >
              <motion.div 
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="relative w-full h-full flex items-center justify-center"
              >
                {/* 🚀 Lightbox Image Optimized with Bunny */}
                <Image 
                  src={urlFor(images[index]).url()}
                  alt={`${projectName} full view ${index + 1}`}
                  fill
                  className="object-contain pointer-events-none drop-shadow-2xl select-none"
                  sizes="100vw"
                />
              </motion.div>
            </motion.div>

            <div className="absolute inset-x-0 bottom-12 flex justify-center items-center gap-12 z-[100]">
              <button aria-label={isArabic ? "الصورة التالية" : "Previous image"} 
                onClick={isArabic ? next : prev} 
                className="w-16 h-16 bg-white/5 border border-white/10 rounded-full flex items-center justify-center text-white hidden md:flex hover:bg-brand-red transition-all duration-300 shadow-xl outline-none"
              >
                <ChevronLeft size={32} />
              </button>
              
              <div className="h-1 w-32 bg-white/10 rounded-full overflow-hidden hidden md:block" dir={isArabic ? 'rtl' : 'ltr'}>
                  <motion.div 
                    className="h-full bg-brand-red" 
                    initial={{ width: 0 }}
                    animate={{ width: `${((index + 1) / images.length) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 100 }}
                  />
              </div>

              <button aria-label={isArabic ? "الصورة السابقة" : "Next image"} 
                onClick={isArabic ? prev : next} 
                className="w-16 h-16 bg-white/5 border border-white/10 rounded-full flex items-center justify-center text-white hidden md:flex hover:bg-brand-red transition-all duration-300 shadow-xl outline-none"
              >
                <ChevronRight size={32} />
              </button>
            </div>
            
            <div className="md:hidden absolute bottom-10 text-white/20 flex flex-col items-center gap-2">
                <div className="w-8 h-1 bg-white/20 rounded-full" />
                <span className="text-[10px] font-bold uppercase tracking-widest">{isArabic ? 'اسحب للإغلاق' : 'Swipe to close'}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
  );
}
