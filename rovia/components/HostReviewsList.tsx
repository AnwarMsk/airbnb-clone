"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface HostReviewsListProps {
  initialReviews: any[];
  listings: any[];
}

export default function HostReviewsList({ initialReviews, listings }: HostReviewsListProps) {
  const router = useRouter();
  const [reviews, setReviews] = useState<any[]>(initialReviews);
  const [selectedListingId, setSelectedListingId] = useState<string>("all");
  const [replyComments, setReplyComments] = useState<Record<string, string>>({});
  const [submittingIds, setSubmittingIds] = useState<Record<string, boolean>>({});

  // Filter reviews based on dropdown selection
  const filteredReviews = reviews.filter((r) => {
    if (selectedListingId === "all") return true;
    return r.listing.id === selectedListingId;
  });

  const handleReplyChange = (reviewId: string, value: string) => {
    setReplyComments((prev) => ({
      ...prev,
      [reviewId]: value,
    }));
  };

  const handleReplySubmit = async (reviewId: string) => {
    const text = replyComments[reviewId]?.trim();
    if (!text || text.length === 0) return;

    setSubmittingIds((prev) => ({ ...prev, [reviewId]: true }));

    try {
      const res = await fetch(`/api/host/reviews/${reviewId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment: text }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit reply.");
      }

      // Update local state to add reply
      setReviews((prev) =>
        prev.map((r) =>
          r._id === reviewId
            ? {
                ...r,
                hostReply: {
                  comment: text,
                  createdAt: new Date().toISOString(),
                },
              }
            : r
        )
      );

      // Reset text field
      setReplyComments((prev) => {
        const copy = { ...prev };
        delete copy[reviewId];
        return copy;
      });

      router.refresh();
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Failed to submit reply.");
    } finally {
      setSubmittingIds((prev) => ({ ...prev, [reviewId]: false }));
    }
  };

  const formatReviewDate = (dateStr: string) => {
    const options: Intl.DateTimeFormatOptions = {
      month: "short",
      day: "numeric",
      year: "numeric",
    };
    return new Date(dateStr).toLocaleDateString("en-US", options);
  };

  return (
    <div className="flex flex-col gap-6 max-w-[1280px] mx-auto pb-stack-xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">Guest Reviews</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">View guest ratings, read feedback, and moderate host replies.</p>
        </div>

        {/* Dropdown filter */}
        {listings.length > 0 && (
          <div className="relative shrink-0 min-w-[200px]">
            <select
              value={selectedListingId}
              onChange={(e) => setSelectedListingId(e.target.value)}
              className="w-full bg-surface-container-low border border-surface-container hover:bg-surface text-on-surface font-label-md text-sm px-4 py-3 rounded-xl appearance-none outline-none pr-10 cursor-pointer font-semibold shadow-soft"
            >
              <option value="all">All Properties</option>
              {listings.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.title}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              expand_more
            </span>
          </div>
        )}
      </div>

      {/* Reviews Render Grid */}
      <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-soft">
        <div className="flex flex-col gap-6">
          {filteredReviews.length > 0 ? (
            filteredReviews.map((review) => {
              const isSubmitting = submittingIds[review._id] || false;
              const replyText = replyComments[review._id] || "";
              
              return (
                <div key={review._id} className="p-5 rounded-2xl border border-surface-container hover:border-surface-variant bg-surface transition-all flex flex-col gap-4">
                  {/* Guest User Header */}
                  <div className="flex justify-between items-start flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <Image
                        src={review.author.avatarUrl || "/default-avatar.svg"}
                        alt={review.author.name}
                        width={44}
                        height={44}
                        className="rounded-full object-cover border border-surface-container"
                      />
                      <div>
                        <h4 className="font-label-md text-label-md text-on-surface font-bold">
                          {review.author.name}
                        </h4>
                        <p className="font-body-sm text-xs text-on-surface-variant">
                          Left feedback on <span className="font-bold text-on-surface">{review.listing.title}</span> • {formatReviewDate(review.createdAt)}
                        </p>
                      </div>
                    </div>

                    {/* Star Badge */}
                    <div className="flex items-center gap-1 bg-primary/5 border border-primary/10 px-3 py-1 rounded-full shrink-0">
                      <span className="material-symbols-outlined icon-fill text-primary text-[16px]">star</span>
                      <span className="font-label-sm text-xs font-bold text-on-surface">
                        {review.rating}
                      </span>
                    </div>
                  </div>

                  {/* Review Text */}
                  <p className="font-body-md text-sm text-on-surface-variant leading-relaxed pl-1 whitespace-pre-line italic">
                    &ldquo;{review.comment}&rdquo;
                  </p>

                  {/* Host Reply Section */}
                  <div className="mt-2 pl-2 border-l-2 border-primary-container/60">
                    {review.hostReply ? (
                      <div className="bg-surface-container-low p-4 rounded-xl border border-surface-container flex flex-col gap-1.5 animate-in fade-in duration-200">
                        <div className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-primary text-[18px]">admin_panel_settings</span>
                          <span className="font-label-sm text-xs text-on-surface font-bold">Your Response</span>
                          <span className="text-[10px] text-on-surface-variant font-medium">• {formatReviewDate(review.hostReply.createdAt)}</span>
                        </div>
                        <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                          {review.hostReply.comment}
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3">
                        <div className="flex border border-outline rounded-xl overflow-hidden bg-surface-container-low focus-within:border-primary transition-colors relative">
                          <textarea
                            value={replyText}
                            onChange={(e) => handleReplyChange(review._id, e.target.value)}
                            placeholder="Write a public response to this review..."
                            rows={2}
                            disabled={isSubmitting}
                            className="bg-transparent border-none outline-none font-body-sm text-xs text-on-surface w-full p-3 resize-none leading-relaxed"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleReplySubmit(review._id)}
                          disabled={isSubmitting || replyText.trim().length === 0}
                          className="w-fit self-end bg-primary hover:bg-surface-tint disabled:opacity-50 text-on-primary font-label-sm text-xs px-4 py-2 rounded-lg font-bold cursor-pointer transition-colors shadow-soft flex items-center gap-1.5"
                        >
                          {isSubmitting ? (
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <span className="material-symbols-outlined text-[14px]">reply</span>
                          )}
                          <span>Post Response</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-20 flex flex-col items-center justify-center gap-2 text-on-surface-variant">
              <span className="material-symbols-outlined text-6xl text-surface-dim mb-2 icon-fill">forum</span>
              <p className="font-body-md text-body-md font-medium">No reviews found for your listings.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
