"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface ReviewAuthor {
  id: string;
  name: string;
  avatarUrl: string;
}

interface ReviewItem {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  author: ReviewAuthor;
  hostReply?: {
    comment: string;
    createdAt: string;
  };
}

interface ReviewsSectionProps {
  listingId: string;
  initialReviews: ReviewItem[];
  isEligible: boolean;
  eligibleBookingId: string;
  hasReviewed: boolean;
}

export default function ReviewsSection({
  listingId,
  initialReviews,
  isEligible,
  eligibleBookingId,
  hasReviewed,
}: ReviewsSectionProps) {
  const router = useRouter();
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [userHasReviewed, setUserHasReviewed] = useState(hasReviewed);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const formatReviewDate = (dateStr: string) => {
    const options: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };
    return new Date(dateStr).toLocaleDateString("en-US", options);
  };

  // Client-side distribution maths
  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? Math.round((reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews) * 100) / 100
      : 0;

  const distribution = [0, 0, 0, 0, 0]; // 1 to 5 stars
  reviews.forEach((r) => {
    const idx = Math.min(Math.max(Math.floor(r.rating) - 1, 0), 4);
    distribution[idx]++;
  });

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (comment.trim().length < 10) {
      setError("Review comment must be at least 10 characters long.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/listings/${listingId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment: comment.trim(), bookingId: eligibleBookingId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit review.");
      }

      setSuccess("Review submitted successfully! Thank you for sharing your experience.");
      setComment("");
      setRating(5);
      setUserHasReviewed(true);

      // Fetch fresh list of reviews to populate author profile details correctly
      const reviewsRes = await fetch(`/api/listings/${listingId}/reviews`);
      if (reviewsRes.ok) {
        const updatedReviews = await reviewsRes.json();
        setReviews(updatedReviews);
      }

      router.refresh(); // Sync parent listing statistics
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <header className="flex justify-between items-baseline flex-wrap gap-4 pb-2 border-b border-surface-variant/40">
        <div>
          <h2 className="font-headline-md text-headline-md text-on-surface font-bold flex items-center gap-2">
            Guest Reviews
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Real guest reviews and rating feedback
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-primary/5 px-4 py-2 rounded-full border border-primary/10">
          <span className="material-symbols-outlined icon-fill text-primary text-[22px]">star</span>
          <span className="font-headline-sm text-headline-sm font-bold text-on-surface">
            {averageRating > 0 ? averageRating.toFixed(2) : "New"}
          </span>
          <span className="text-surface-dim font-bold text-lg">•</span>
          <span className="font-label-lg text-label-lg font-bold text-on-surface-variant">
            {totalReviews} review{totalReviews !== 1 ? "s" : ""}
          </span>
        </div>
      </header>

      {/* Review Aggregates & Review Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-stack-lg">
        {/* Left Side: Stats Overview & Star Distribution */}
        <div className="lg:col-span-1 bg-surface-container-low border border-surface-variant p-6 rounded-[24px] flex flex-col gap-6 soft-float">
          <h3 className="font-body-lg text-lg text-on-surface font-bold">Rating Overview</h3>
          <div className="flex flex-col gap-3">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = distribution[stars - 1];
              const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
              return (
                <div key={stars} className="flex items-center gap-3 text-sm font-medium">
                  <span className="w-12 text-on-surface-variant text-right shrink-0">{stars} star{stars !== 1 ? "s" : ""}</span>
                  <div className="flex-grow h-2.5 bg-surface-variant rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-on-surface text-right shrink-0 font-bold">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Write a Review Form */}
        <div className="lg:col-span-2">
          {isEligible && !userHasReviewed ? (
            <form onSubmit={handleReviewSubmit} className="bg-surface border border-surface-variant p-6 rounded-[24px] soft-float flex flex-col gap-4">
              <h3 className="font-headline-md text-xl text-on-surface font-bold">Write a review</h3>
              <p className="font-body-md text-sm text-on-surface-variant">
                You booked this property recently. Tell others about your stay and rate your experience.
              </p>

              {error && (
                <div className="bg-error-container/20 border border-error/20 p-4 rounded-xl flex items-center gap-2 text-error text-sm font-semibold">
                  <span className="material-symbols-outlined">error</span>
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="bg-primary-container/20 border border-primary/20 p-4 rounded-xl flex items-center gap-2 text-primary text-sm font-semibold">
                  <span className="material-symbols-outlined">check_circle</span>
                  <span>{success}</span>
                </div>
              )}

              {/* Interactive Star Picker */}
              <div className="flex flex-col gap-1.5 my-1">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase">Select rating stars</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((starIdx) => {
                    const isActive = hoverRating !== null ? starIdx <= hoverRating : starIdx <= rating;
                    return (
                      <button
                        key={starIdx}
                        type="button"
                        onClick={() => setRating(starIdx)}
                        onMouseEnter={() => setHoverRating(starIdx)}
                        onMouseLeave={() => setHoverRating(null)}
                        className="cursor-pointer transition-all hover:scale-125 active:scale-90"
                      >
                        <span
                          className={`material-symbols-outlined text-[36px] ${
                            isActive ? "text-primary icon-fill" : "text-surface-dim"
                          }`}
                        >
                          star
                        </span>
                      </button>
                    );
                  })}
                  <span className="font-label-lg text-label-lg font-bold text-on-surface ml-2">
                    {hoverRating !== null ? hoverRating : rating} of 5
                  </span>
                </div>
              </div>

              {/* Comment text area */}
              <div className="flex flex-col border border-outline rounded-[16px] overflow-hidden bg-surface group relative hover:border-primary focus-within:border-primary transition-colors">
                <label className="block p-3 pb-1 font-label-sm text-label-sm text-on-surface-variant font-bold uppercase">
                  Your feedback review comment
                </label>
                <textarea
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share details of your experience at this property..."
                  rows={4}
                  className="bg-transparent border-none outline-none font-body-md text-body-md text-on-surface w-full px-3 pb-3 resize-none"
                />
                <span className="absolute bottom-2 right-3 text-xs text-on-surface-variant font-medium">
                  {comment.length} chars (min 10)
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || comment.trim().length < 10}
                className="w-fit bg-primary hover:bg-surface-tint disabled:opacity-50 disabled:pointer-events-none text-on-primary px-6 py-3.5 rounded-full font-label-md font-bold transition-all hover:scale-[1.03] active:scale-[0.97] shadow-soft flex items-center gap-2 cursor-pointer self-end"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Submit Review"
                )}
              </button>
            </form>
          ) : isEligible && userHasReviewed ? (
            <div className="border border-dashed border-surface-variant p-10 rounded-[24px] text-center text-on-surface-variant flex flex-col items-center justify-center h-full">
              <span className="material-symbols-outlined text-[48px] text-primary icon-fill mb-2">check_circle</span>
              <h4 className="font-body-lg text-lg text-on-surface font-bold">Review submitted!</h4>
              <p className="font-body-md text-sm mt-1 max-w-sm">
                You have already submitted a review for this stay. Thank you for your feedback!
              </p>
            </div>
          ) : (
            <div className="border border-dashed border-surface-variant p-10 rounded-[24px] text-center text-on-surface-variant flex flex-col items-center justify-center h-full">
              <span className="material-symbols-outlined text-[48px] text-surface-dim mb-2">rate_review</span>
              <h4 className="font-body-lg text-lg text-on-surface font-bold">Write a review</h4>
              <p className="font-body-md text-sm mt-1 max-w-md">
                Only guests who have confirmed and completed a reservation at this listing can leave a review within 7 days of checkout.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Reviews List */}
      <section className="mt-4">
        <h3 className="font-headline-md text-xl text-on-surface font-bold mb-6">
          Guest Comments ({reviews.length})
        </h3>
        {reviews.length === 0 ? (
          <div className="border border-dashed border-surface-variant p-12 rounded-[24px] text-center text-on-surface-variant text-sm font-medium">
            <span className="material-symbols-outlined text-5xl mb-2 icon-fill text-surface-dim">chat_bubble</span>
            <p>No reviews have been left for this listing yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((review) => (
              <div
                key={review._id}
                className="border border-surface-variant bg-surface rounded-[24px] p-6 soft-float flex flex-col justify-between transition-all hover:scale-[1.01]"
              >
                <div>
                  <div className="flex justify-between items-start gap-4">
                    {/* User profile details */}
                    <div className="flex items-center gap-3">
                      <Image
                        src={review.author.avatarUrl || "/default-avatar.svg"}
                        alt={`${review.author.name} Avatar`}
                        width={44}
                        height={44}
                        className="rounded-full object-cover border border-surface-variant"
                      />
                      <div>
                        <h4 className="font-body-md text-on-surface font-bold">
                          {review.author.name}
                        </h4>
                        <p className="font-body-sm text-xs text-on-surface-variant font-medium">
                          {formatReviewDate(review.createdAt)}
                        </p>
                      </div>
                    </div>
                    {/* Star Rating display */}
                    <div className="flex items-center gap-0.5 bg-surface-variant/40 px-2.5 py-1 rounded-full shrink-0">
                      <span className="material-symbols-outlined icon-fill text-primary text-[15px]">star</span>
                      <span className="font-label-md text-xs font-bold text-on-surface">
                        {review.rating}
                      </span>
                    </div>
                  </div>
                  <p className="font-body-md text-sm text-on-surface-variant leading-relaxed mt-4 whitespace-pre-line">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                {/* Host Reply display */}
                {review.hostReply && (
                  <div className="mt-4 p-4 rounded-xl bg-surface-container-low border border-surface-container flex flex-col gap-1.5 animate-in fade-in duration-200">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-primary text-[16px]">admin_panel_settings</span>
                      <span className="font-label-sm text-[11px] text-on-surface font-bold">Host Response</span>
                      <span className="text-[10px] text-on-surface-variant font-medium">• {formatReviewDate(review.hostReply.createdAt)}</span>
                    </div>
                    <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                      {review.hostReply.comment}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
