"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleTabChange = (tab: "login" | "signup") => {
    setActiveTab(tab);
    setError(null);
    setSuccessMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      if (activeTab === "signup") {
        // 1. Trigger registration API POST call
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to register.");
        }

        setSuccessMessage("Registered successfully! Logging you in...");
      }

      // 2. Trigger credentials signIn
      const loginResult = await signIn("credentials", {
        redirect: false,
        email,
        password
      });

      if (loginResult?.error) {
        throw new Error(loginResult.error);
      }

      // Successful Auth redirect
      router.push(callbackUrl);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An unexpected authentication error occurred.");
      setSuccessMessage(null);
      setLoading(false);
    }
  };

  return (
    <main className="bg-surface-container-low min-h-screen flex items-center justify-center p-gutter-mobile md:p-gutter-desktop">
      <div className="w-full max-w-md bg-surface rounded-2xl shadow-[0px_4px_20px_rgba(0,0,0,0.05)] overflow-hidden transition-all duration-300 transform">
        {/* Auth Card Header */}
        <div className="pt-stack-lg px-stack-lg pb-stack-md text-center">
          <Link href="/" className="font-headline-md text-headline-md text-primary font-bold mb-base block hover:scale-105 transition-transform">
            LuxeStay
          </Link>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2">
            {activeTab === "login" 
              ? "Welcome back to your sanctuary." 
              : "Discover extraordinary coastal retreats."}
          </p>
        </div>

        {/* Dynamic Auth Tabs */}
        <div className="flex border-b border-surface-variant">
          <button 
            type="button"
            onClick={() => handleTabChange("login")}
            className={`flex-1 py-stack-md font-label-md text-label-md text-center transition-all border-b-2 cursor-pointer ${
              activeTab === "login" 
                ? "text-primary border-primary font-bold" 
                : "text-on-surface-variant border-transparent hover:text-primary"
            }`}
          >
            Log in
          </button>
          <button 
            type="button"
            onClick={() => handleTabChange("signup")}
            className={`flex-1 py-stack-md font-label-md text-label-md text-center transition-all border-b-2 cursor-pointer ${
              activeTab === "signup" 
                ? "text-primary border-primary font-bold" 
                : "text-on-surface-variant border-transparent hover:text-primary"
            }`}
          >
            Sign up
          </button>
        </div>

        {/* Form Container */}
        <div className="p-stack-lg">
          {/* Notification Banners */}
          {error && (
            <div className="mb-6 p-4 bg-error-container text-on-error-container rounded-2xl flex items-start gap-3 text-sm animate-in fade-in slide-in-from-top-1 duration-200">
              <span className="material-symbols-outlined text-lg shrink-0">error</span>
              <span className="font-body-sm">{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-6 p-4 bg-secondary-container text-on-secondary-container rounded-2xl flex items-start gap-3 text-sm animate-in fade-in slide-in-from-top-1 duration-200">
              <span className="material-symbols-outlined text-lg shrink-0">check_circle</span>
              <span className="font-body-sm">{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-stack-md">
            {/* Name Input (Sign Up Mode Only) */}
            {activeTab === "signup" && (
              <div className="relative animate-in fade-in duration-300">
                <input 
                  id="name"
                  name="name"
                  type="text" 
                  placeholder="Full name" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={activeTab === "signup"}
                  className="peer w-full h-14 px-4 pt-4 pb-2 bg-[#F2F2F2] border border-transparent rounded-2xl text-on-surface focus:outline-none focus:bg-surface focus:border-primary transition-all font-body-md text-body-md placeholder-transparent"
                />
                <label 
                  htmlFor="name"
                  className="absolute left-4 top-2 text-label-sm font-label-sm text-on-surface-variant transition-all cursor-text peer-placeholder-shown:top-4 peer-placeholder-shown:text-body-md peer-placeholder-shown:font-body-md peer-focus:top-2 peer-focus:text-label-sm peer-focus:font-label-sm peer-focus:text-primary"
                >
                  Full name
                </label>
              </div>
            )}

            {/* Email Input */}
            <div className="relative">
              <input 
                id="email"
                name="email"
                type="email" 
                placeholder="Email address" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="peer w-full h-14 px-4 pt-4 pb-2 bg-[#F2F2F2] border border-transparent rounded-2xl text-on-surface focus:outline-none focus:bg-surface focus:border-primary transition-all font-body-md text-body-md placeholder-transparent"
              />
              <label 
                htmlFor="email"
                className="absolute left-4 top-2 text-label-sm font-label-sm text-on-surface-variant transition-all cursor-text peer-placeholder-shown:top-4 peer-placeholder-shown:text-body-md peer-placeholder-shown:font-body-md peer-focus:top-2 peer-focus:text-label-sm peer-focus:font-label-sm peer-focus:text-primary"
              >
                Email address
              </label>
            </div>

            {/* Password Input */}
            <div className="relative">
              <input 
                id="password"
                name="password"
                type="password" 
                placeholder="Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="peer w-full h-14 px-4 pt-4 pb-2 bg-[#F2F2F2] border border-transparent rounded-2xl text-on-surface focus:outline-none focus:bg-surface focus:border-primary transition-all font-body-md text-body-md placeholder-transparent"
              />
              <label 
                htmlFor="password"
                className="absolute left-4 top-2 text-label-sm font-label-sm text-on-surface-variant transition-all cursor-text peer-placeholder-shown:top-4 peer-placeholder-shown:text-body-md peer-placeholder-shown:font-body-md peer-focus:top-2 peer-focus:text-label-sm peer-focus:font-label-sm peer-focus:text-primary"
              >
                Password
              </label>
            </div>

            {/* Forgot Password Link (Log in Mode Only) */}
            {activeTab === "login" && (
              <div className="flex justify-end mt-1 animate-in fade-in duration-200">
                <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors underline" href="#">
                  Forgot password?
                </a>
              </div>
            )}

            {/* Primary Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full h-12 mt-4 bg-primary hover:bg-primary-container text-on-primary rounded-2xl font-label-md text-label-md transition-all shadow-[0px_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0px_8px_30px_rgba(0,0,0,0.08)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
                  <span>Please wait...</span>
                </>
              ) : (
                <span>Continue</span>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-stack-lg">
            <div className="h-px bg-surface-variant flex-grow"></div>
            <span className="font-body-sm text-body-sm text-on-surface-variant">or</span>
            <div className="h-px bg-surface-variant flex-grow"></div>
          </div>

          {/* Google Auth Button */}
          <button 
            type="button"
            onClick={() => signIn("google", { callbackUrl })}
            className="w-full h-12 flex items-center justify-center gap-3 bg-surface border border-outline-variant rounded-2xl font-label-md text-label-md text-on-surface hover:bg-surface-container transition-all active:scale-[0.98] cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>
      </div>
    </main>
  );
}
