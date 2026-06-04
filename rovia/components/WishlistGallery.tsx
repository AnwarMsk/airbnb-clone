"use client";

import { useState } from "react";
import PropertyCard, { Property } from "./PropertyCard";

interface WishlistGalleryProps {
  initialProperties: Property[];
}

export default function WishlistGallery({ initialProperties }: WishlistGalleryProps) {
  const [properties, setProperties] = useState<Property[]>(initialProperties);

  const handleWishlistToggle = (propertyId: string, isWishlisted: boolean) => {
    // If the user un-saved (un-hearted) the stay, filter it out from the grid view
    if (!isWishlisted) {
      setProperties((prev) => prev.filter((p) => p.id !== propertyId));
    }
  };

  if (properties.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center animate-in fade-in duration-300">
        <span className="material-symbols-outlined text-6xl text-surface-dim mb-4 icon-fill">favorite</span>
        <h3 className="font-headline-md text-headline-md text-on-surface font-bold mb-2">Create your first wishlist</h3>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
          As you search stays, click the heart icon on your favorite properties to save them here for easy planning.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-desktop mt-stack-lg animate-in fade-in duration-300">
      {properties.map((property) => (
        <div key={property.id} className="transition-all duration-300 ease-out">
          <PropertyCard
            property={property}
            isWishlisted={true}
            onWishlistToggle={handleWishlistToggle}
          />
        </div>
      ))}
    </div>
  );
}
