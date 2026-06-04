"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function BecomeHostPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth?callbackUrl=/become-host");
    } else if (session?.user && (session.user as any).isHost) {
      router.push("/host");
    }
  }, [session, status, router]);

  const handleBecomeHost = async () => {
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/host/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to upgrade account.");
      }

      // Update session client-side to synchronize token updates
      await update({ isHost: true });

      // Redirect to host dashboard
      router.push("/host");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      <Navbar variant="home" />

      <main className="flex-grow flex items-center justify-center px-margin-mobile md:px-margin-desktop py-stack-xl">
        <div className="max-w-2xl w-full bg-surface-container-lowest border border-surface-container rounded-3xl p-8 md:p-12 shadow-soft hover:shadow-soft-hover transition-shadow text-center">
          <span className="material-symbols-outlined text-6xl text-primary mb-4 icon-fill">
            home_work
          </span>
          <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight mb-4">
            Become a Host on LuxeStay
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg mx-auto mb-8 leading-relaxed">
            Share your beautiful space with travelers from around the world. We provide you with the premium tools to manage pricing, bookings, and availability with ease.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left mb-10">
            <div className="p-5 bg-surface-container-low rounded-2xl border border-surface-variant flex flex-col gap-2">
              <span className="material-symbols-outlined text-secondary text-2xl">payments</span>
              <h3 className="font-label-md text-label-md text-on-surface font-bold">Earn Revenue</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Set your pricing and receive reservations instantly.</p>
            </div>
            <div className="p-5 bg-surface-container-low rounded-2xl border border-surface-variant flex flex-col gap-2">
              <span className="material-symbols-outlined text-secondary text-2xl">tune</span>
              <h3 className="font-label-md text-label-md text-on-surface font-bold">Full Control</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Block dates and change rates dynamically at any time.</p>
            </div>
            <div className="p-5 bg-surface-container-low rounded-2xl border border-surface-variant flex flex-col gap-2">
              <span className="material-symbols-outlined text-secondary text-2xl">verified_user</span>
              <h3 className="font-label-md text-label-md text-on-surface font-bold">Host Protection</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Verified profiles, stay histories, and 24h locks protection.</p>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-error-container text-on-error-container rounded-xl text-sm font-medium border border-error/20">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => router.back()}
              className="w-full sm:w-auto px-8 py-3.5 border border-outline text-on-surface font-label-md text-label-md rounded-xl hover:bg-surface-variant transition-colors"
            >
              Go Back
            </button>
            <button
              onClick={handleBecomeHost}
              disabled={isLoading}
              className="w-full sm:w-auto px-8 py-3.5 bg-primary text-on-primary font-label-md text-label-md rounded-xl hover:bg-surface-tint disabled:opacity-50 transition-all shadow-md flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Setting up...</span>
                </>
              ) : (
                <span>Confirm & Upgrade</span>
              )}
            </button>
          </div>
        </div>
      </main>

      <Footer variant="home" />
    </div>
  );
}
