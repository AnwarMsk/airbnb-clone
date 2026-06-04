"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QuickEditDrawer from "./QuickEditDrawer";

interface HostListingsListProps {
  initialListings: any[];
  bookings: any[];
}

export default function HostListingsList({ initialListings, bookings }: HostListingsListProps) {
  const router = useRouter();
  const [listings, setListings] = useState<any[]>(initialListings);
  const [activeTab, setActiveTab] = useState<"all" | "active" | "paused">("all");
  const [selectedListing, setSelectedListing] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Compute counts dynamically
  const activeCount = listings.filter((l) => l.status === "active" || !l.status).length;
  const pausedCount = listings.filter((l) => l.status === "paused").length;
  const totalCount = listings.length;

  // Filter listings based on active tab
  const filteredListings = listings.filter((listing) => {
    const isActive = listing.status === "active" || !listing.status;
    if (activeTab === "active") return isActive;
    if (activeTab === "paused") return listing.status === "paused";
    return true;
  });

  const handleToggleStatus = async (listingId: string, currentStatus: string) => {
    setTogglingId(listingId);
    const newStatus = currentStatus === "paused" ? "active" : "paused";

    try {
      const res = await fetch(`/api/host/listings/${listingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        throw new Error("Failed to toggle listing status");
      }

      const updatedListing = await res.json();
      
      // Update local state
      setListings((prev) =>
        prev.map((l) => (l._id === listingId ? updatedListing : l))
      );
      
      // Refresh server components
      router.refresh();
    } catch (error) {
      console.error("Error toggling status:", error);
      alert("Failed to update listing status. Please try again.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    if (!confirm("Are you sure you want to delete this listing? This action cannot be undone.")) {
      return;
    }
    setDeletingId(listingId);

    try {
      const res = await fetch(`/api/host/listings/${listingId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete listing.");
      }

      // Update state to remove deleted listing
      setListings((prev) => prev.filter((l) => l._id !== listingId));
      router.refresh();
    } catch (error: any) {
      console.error("Error deleting listing:", error);
      alert(error.message || "Failed to delete listing. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpenDrawer = (listing: any) => {
    setSelectedListing(listing);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setSelectedListing(null);
    setIsDrawerOpen(false);
  };

  const handleSaveDrawer = () => {
    handleCloseDrawer();
    // Re-fetch listing updates by refreshing router
    router.refresh();
    // Wait for router refresh, or we can reload window location
    window.location.reload();
  };

  return (
    <div className="flex flex-col gap-6 max-w-[1280px] mx-auto pb-stack-xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">Properties</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">Manage your properties, pricing, and nightly availability.</p>
        </div>
        
        <Link 
          href="/host/listings/new"
          className="px-5 py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-surface-tint transition-all shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          <span>Create New Listing</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 bg-surface-container-low p-1 rounded-full w-max border border-surface-container">
        <button 
          onClick={() => setActiveTab("all")}
          className={`font-label-sm text-label-sm px-5 py-2.5 rounded-full transition-all cursor-pointer ${
            activeTab === "all"
              ? "bg-surface-container-lowest shadow-sm text-on-surface font-bold"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          All Listings ({totalCount})
        </button>
        <button 
          onClick={() => setActiveTab("active")}
          className={`font-label-sm text-label-sm px-5 py-2.5 rounded-full transition-all cursor-pointer ${
            activeTab === "active"
              ? "bg-surface-container-lowest shadow-sm text-on-surface font-bold"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          Active ({activeCount})
        </button>
        <button 
          onClick={() => setActiveTab("paused")}
          className={`font-label-sm text-label-sm px-5 py-2.5 rounded-full transition-all cursor-pointer ${
            activeTab === "paused"
              ? "bg-surface-container-lowest shadow-sm text-on-surface font-bold"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          Paused ({pausedCount})
        </button>
      </div>

      {/* Listings Table / Cards */}
      <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-soft">
        <div className="flex flex-col gap-4">
          {filteredListings.length > 0 ? (
            filteredListings.map((listing) => {
              const isActive = listing.status === "active" || !listing.status;
              const isToggling = togglingId === listing._id;
              
              // Filter bookings specifically for this listing to calculate dates
              const listingBookings = bookings.filter(
                (b) => b.listing.id.toString() === listing._id.toString()
              );
              
              return (
                <div 
                  key={listing._id.toString()} 
                  className={`flex flex-col md:flex-row md:items-center gap-6 p-4 rounded-2xl border transition-all ${
                    isDrawerOpen && selectedListing?._id === listing._id
                      ? "border-primary bg-surface-container-low shadow-sm"
                      : "border-transparent hover:border-surface-variant hover:bg-surface-container-low"
                  }`}
                >
                  {/* Thumbnail Image */}
                  <div className="relative w-full md:w-32 h-24 rounded-xl overflow-hidden shrink-0 bg-surface-container">
                    <Image
                      alt={listing.title}
                      src={listing.imageUrls[0] || "/default-avatar.svg"}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Title & Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-label-md text-label-md text-on-surface font-bold truncate max-w-[280px]">
                          {listing.title}
                        </h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">location_on</span>
                          {listing.location.city}, {listing.location.state}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 mt-4 pt-4 border-t border-surface-container-high text-xs">
                      <div>
                        <p className="font-label-sm text-label-sm text-on-surface-variant">Base Price</p>
                        <p className="font-body-md text-body-md text-on-surface font-bold">
                          ${listing.price} <span className="text-xs font-normal text-on-surface-variant">/night</span>
                        </p>
                      </div>
                      <div>
                        <p className="font-label-sm text-label-sm text-on-surface-variant">Active Bookings</p>
                        <p className="font-body-md text-body-md text-on-surface font-bold">
                          {listingBookings.length} bookings
                        </p>
                      </div>
                      <div>
                        <p className="font-label-sm text-label-sm text-on-surface-variant">Capacity</p>
                        <p className="font-body-md text-body-md text-on-surface font-bold">
                          {listing.capacity.guests} guests
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex items-center md:flex-col justify-between md:justify-center gap-4 shrink-0 mt-4 md:mt-0 border-t md:border-t-0 pt-4 md:pt-0 border-surface-container">
                    <div className="flex items-center gap-3">
                      <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500' : 'bg-surface-dim'}`}></span>
                      <span className="font-label-sm text-label-sm text-on-surface font-semibold">
                        {isActive ? "Active" : "Paused"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleToggleStatus(listing._id, listing.status)}
                        disabled={isToggling}
                        className="px-4 py-2 text-xs font-label-md font-semibold text-on-surface border border-outline rounded-xl hover:bg-surface-variant transition-colors disabled:opacity-50 cursor-pointer"
                        title={isActive ? "Pause Listing" : "Publish Listing"}
                      >
                        {isToggling ? "Saving..." : isActive ? "Pause" : "Unpause"}
                      </button>
                      
                      <button 
                        onClick={() => handleOpenDrawer(listing)}
                        className="p-2.5 rounded-xl bg-surface-container text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all cursor-pointer flex items-center justify-center"
                        title="Edit Availability & Price"
                      >
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </button>

                      <button 
                        onClick={() => handleDeleteListing(listing._id)}
                        disabled={deletingId === listing._id}
                        className="p-2.5 rounded-xl bg-surface-container text-on-surface-variant hover:text-error hover:bg-error/10 transition-all cursor-pointer flex items-center justify-center disabled:opacity-50"
                        title="Delete Property"
                      >
                        {deletingId === listing._id ? (
                          <div className="w-[20px] h-[20px] border-2 border-error border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <span className="material-symbols-outlined text-[20px]">delete</span>
                        )}
                      </button>
                      
                      <Link 
                        href={`/listings/${listing._id.toString()}`}
                        target="_blank"
                        className="p-2.5 rounded-xl bg-surface-container text-on-surface-variant hover:text-secondary hover:bg-secondary/10 transition-all flex items-center justify-center"
                        title="View Listing Page"
                      >
                        <span className="material-symbols-outlined text-[20px]">open_in_new</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-20 flex flex-col items-center justify-center gap-2">
              <span className="material-symbols-outlined text-6xl text-surface-dim mb-2">home_work</span>
              <p className="font-body-md text-body-md text-on-surface-variant font-medium">No properties found in this tab.</p>
              {activeTab !== "all" && (
                <button 
                  onClick={() => setActiveTab("all")}
                  className="mt-2 text-primary font-label-sm text-label-sm hover:underline cursor-pointer"
                >
                  Clear filter tabs
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Slide-over Quick Edit Drawer */}
      {selectedListing && (
        <QuickEditDrawer
          listing={selectedListing}
          bookings={bookings.filter(
            (b) => b.listing.id.toString() === selectedListing._id.toString()
          )}
          isOpen={isDrawerOpen}
          onClose={handleCloseDrawer}
          onSave={handleSaveDrawer}
        />
      )}
    </div>
  );
}
