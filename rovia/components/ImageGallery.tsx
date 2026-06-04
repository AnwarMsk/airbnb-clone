"use client";

import { useState } from "react";
import Image from "next/image";

interface ImageGalleryProps {
  images: string[];
}

export default function ImageGallery({ images }: ImageGalleryProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const openModal = (index: number) => {
    setCurrentIndex(index);
    setIsModalOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setIsModalOpen(false);
    document.body.style.overflow = '';
  };

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <>
      <section className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-2 h-[400px] md:h-[500px] rounded-[16px] overflow-hidden mb-stack-xl relative">
        <div className="col-span-1 md:col-span-2 row-span-2 relative group cursor-pointer" onClick={() => openModal(0)}>
          <Image 
            src={images[0]} 
            alt="Large view" 
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105" 
          />
          <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-300"></div>
        </div>
        {images.slice(1, 5).map((src, index) => (
          <div key={index} className="hidden md:block col-span-1 row-span-1 relative group cursor-pointer" onClick={() => openModal(index + 1)}>
            <Image 
              src={src} 
              alt={`Gallery image ${index + 1}`} 
              fill
              sizes="25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105" 
            />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-300"></div>
          </div>
        ))}
        {images.length > 1 && (
          <button 
            type="button"
            onClick={(e) => { e.stopPropagation(); openModal(0); }}
            className="absolute bottom-4 right-4 bg-surface text-on-surface px-4 py-2 rounded-lg font-label-md text-label-md shadow-sm border border-surface-variant flex items-center gap-2 z-10 hover:bg-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">grid_view</span>
            Show all photos
          </button>
        )}
      </section>

      {/* Modal */}
      {isModalOpen ? (
        <div className="fixed inset-0 z-[100] bg-black bg-opacity-95 flex items-center justify-center animate-in fade-in duration-200">
          <button 
            type="button"
            onClick={closeModal}
            className="absolute top-6 left-6 text-white hover:bg-white/20 p-2 rounded-full transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[24px]">close</span>
            <span className="font-label-md">Close</span>
          </button>
          
          <div className="absolute top-6 right-6 text-white font-label-md">
            {currentIndex + 1} / {images.length}
          </div>

          <button 
            type="button"
            onClick={prevImage}
            className="absolute left-6 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 p-4 rounded-full transition-colors"
          >
            <span className="material-symbols-outlined text-[32px]">chevron_left</span>
          </button>

          <div className="relative w-full max-w-5xl aspect-video mx-16">
            <Image 
              src={images[currentIndex]}
              alt={`Modal image ${currentIndex + 1}`}
              fill
              className="object-contain"
            />
          </div>

          <button 
            type="button"
            onClick={nextImage}
            className="absolute right-6 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 p-4 rounded-full transition-colors"
          >
            <span className="material-symbols-outlined text-[32px]">chevron_right</span>
          </button>
        </div>
      ) : null}
    </>
  );
}
