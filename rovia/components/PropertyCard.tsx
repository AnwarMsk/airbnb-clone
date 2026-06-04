"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export interface Property {
  id: string;
  title: string;
  location: string;
  rating: number;
  distance: string;
  dates: string;
  price: number;
  imageUrls: string[];
}

interface PropertyCardProps {
  property: Property;
  priority?: boolean;
  isWishlisted?: boolean;
  onWishlistToggle?: (propertyId: string, newState: boolean) => void;
}

export default function PropertyCard({ 
  property, 
  priority = false, 
  isWishlisted = false,
  onWishlistToggle 
}: PropertyCardProps) {
  const router = useRouter();
  const { status } = useSession();

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [prevIsWishlisted, setPrevIsWishlisted] = useState(isWishlisted);
  const [isFavorite, setIsFavorite] = useState(isWishlisted);
  const [isHovered, setIsHovered] = useState(false);

  // Sync state with incoming props (essential for dynamic un-saving feedback)
  if (isWishlisted !== prevIsWishlisted) {
    setPrevIsWishlisted(isWishlisted);
    setIsFavorite(isWishlisted);
  }

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault(); 
    setCurrentImageIndex((prev) => (prev + 1) % property.imageUrls.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev - 1 + property.imageUrls.length) % property.imageUrls.length);
  };

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    
    // Auth guard redirect if logged out
    if (status === "unauthenticated") {
      router.push(`/auth?callbackUrl=/`);
      return;
    }

    const nextState = !isFavorite;
    setIsFavorite(nextState);

    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: property.id })
      });
      
      if (!res.ok) {
        throw new Error("Failed to save to wishlist.");
      }

      if (onWishlistToggle) {
        onWishlistToggle(property.id, nextState);
      }
    } catch (err) {
      console.error(err);
      // Revert UI state if API fails
      setIsFavorite(isFavorite);
    }
  };

  return (
    <Link 
      href={`/listings/${property.id}`} 
      className="group cursor-pointer block" 
      onMouseEnter={() => setIsHovered(true)} 
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden mb-stack-sm bg-surface-container">
        {/* Image */}
        <div className="w-full h-full relative">
          <Image 
            src={property.imageUrls[currentImageIndex]}
            alt={property.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
            priority={priority} // Priority for first few
          />
        </div>
        
        {/* Arrows */}
        {isHovered && property.imageUrls.length > 1 ? (
          <>
            <button 
              onClick={prevImage}
              type="button"
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-surface/90 hover:bg-surface text-on-surface p-1 rounded-full shadow-md z-10 transition-transform hover:scale-105"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_left</span>
            </button>
            <button 
              onClick={nextImage}
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-surface/90 hover:bg-surface text-on-surface p-1 rounded-full shadow-md z-10 transition-transform hover:scale-105"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_right</span>
            </button>
          </>
        ) : null}

        {/* Dots */}
        {property.imageUrls.length > 1 ? (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {property.imageUrls.map((_, idx) => (
              <div 
                key={idx} 
                className={`w-1.5 h-1.5 rounded-full transition-all ${idx === currentImageIndex ? 'bg-surface scale-110' : 'bg-surface/50'}`}
              />
            ))}
          </div>
        ) : null}

        {/* Favorite Button */}
        <button 
          onClick={toggleFavorite}
          type="button"
          className="absolute top-3 right-3 transition-transform drop-shadow-md z-10 hover:scale-110 active:scale-95"
        >
          <span className={`material-symbols-outlined text-[28px] ${isFavorite ? 'icon-fill text-primary' : 'text-on-primary'}`}>favorite</span>
        </button>
      </div>
      
      {/* Content */}
      <div className="flex justify-between items-start">
        <h3 className="font-body-md text-body-md font-semibold text-on-surface truncate">{property.location}</h3>
        <div className="flex items-center gap-1 text-on-surface shrink-0">
          <span className="material-symbols-outlined text-sm icon-fill">star</span>
          <span className="font-body-sm text-body-sm">
            {property.rating > 0 ? property.rating.toFixed(2) : "New"}
          </span>
        </div>
      </div>
      <p className="font-body-sm text-body-sm text-on-surface-variant">{property.distance}</p>
      <p className="font-body-sm text-body-sm text-on-surface-variant mb-1">{property.dates}</p>
      <p className="font-body-md text-body-md text-on-surface"><span className="font-semibold">${property.price}</span> night</p>
    </Link>
  );
}
