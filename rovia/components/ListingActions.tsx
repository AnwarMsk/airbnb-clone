"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface ListingActionsProps {
  listingId: string;
  initialIsFavorite: boolean;
}

export default function ListingActions({ listingId, initialIsFavorite }: ListingActionsProps) {
  const { data: session } = useSession();
  const router = useRouter();

  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy listing URL:", err);
    }
  };

  const handleSave = async () => {
    if (!session) {
      router.push(`/auth?callbackUrl=/listings/${listingId}`);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId }),
      });

      if (res.ok) {
        const data = await res.json();
        // Since the backend API toggles (saves/deletes) and returns { wishlisted: boolean }
        if (data && typeof data.wishlisted === "boolean") {
          setIsFavorite(data.wishlisted);
        } else {
          setIsFavorite((prev) => !prev);
        }
        router.refresh(); // Refresh listings/wishlist pages
      }
    } catch (err) {
      console.error("Failed to update wishlist:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex gap-stack-md">
      {/* Share Button */}
      <button
        type="button"
        onClick={handleShare}
        className="flex items-center gap-2 hover:bg-surface-variant px-3 py-2 rounded-lg transition-all text-on-surface hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
      >
        <span className="material-symbols-outlined text-[20px]">
          {copied ? "check_circle" : "ios_share"}
        </span>
        <span className="font-label-md text-label-md underline hidden md:inline">
          {copied ? "Copied!" : "Share"}
        </span>
      </button>

      {/* Save / Favorite Button */}
      <button
        type="button"
        onClick={handleSave}
        disabled={isLoading}
        className="flex items-center gap-2 hover:bg-surface-variant px-3 py-2 rounded-lg transition-all text-on-surface hover:scale-[1.02] active:scale-[0.98] cursor-pointer disabled:opacity-50"
      >
        <span className={`material-symbols-outlined text-[20px] ${isFavorite ? "text-primary icon-fill" : ""}`}>
          {isFavorite ? "favorite" : "favorite_border"}
        </span>
        <span className="font-label-md text-label-md underline hidden md:inline">
          {isFavorite ? "Saved" : "Save"}
        </span>
      </button>
    </div>
  );
}
