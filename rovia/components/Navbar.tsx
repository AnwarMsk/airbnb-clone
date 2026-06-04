/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import Link from "next/link";
import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import Image from "next/image";

interface NavbarProps {
  variant?: "home" | "detail";
}

interface DBLocation {
  city: string;
  state: string;
  country: string;
}

function NavbarContent({ variant = "home" }: NavbarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [location, setLocation] = useState("");
  const [guests, setGuests] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [dbLocations, setDbLocations] = useState<DBLocation[]>([]);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const searchRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  // Fetch unique database locations on mount
  useEffect(() => {
    fetch("/api/locations")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDbLocations(data);
        }
      })
      .catch((err) => console.error("Error fetching locations:", err));
  }, []);

  // Sync state with URL params
  useEffect(() => {
    setLocation(searchParams.get("location") || "");
    setGuests(searchParams.get("guests") || "");
    setCheckIn(searchParams.get("checkIn") || "");
    setCheckOut(searchParams.get("checkOut") || "");
  }, [searchParams]);

  // Close search & dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchExpanded(false);
        setShowLocationDropdown(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setIsAccountDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSearchExpanded]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());

    if (location.trim()) {
      params.set("location", location.trim());
    } else {
      params.delete("location");
    }

    if (guests.trim()) {
      params.set("guests", guests.trim());
    } else {
      params.delete("guests");
    }

    if (checkIn) {
      params.set("checkIn", checkIn);
    } else {
      params.delete("checkIn");
    }

    if (checkOut) {
      params.set("checkOut", checkOut);
    } else {
      params.delete("checkOut");
    }

    router.push(`/?${params.toString()}`);
    setIsSearchExpanded(false);
    setShowLocationDropdown(false);
  };

  const activeLocation = searchParams.get("location");
  const activeGuests = searchParams.get("guests");

  // Dynamic filter for location auto-suggest dropdown
  const filteredLocations = dbLocations.filter((loc) => {
    const term = location.toLowerCase().trim();
    if (!term) return true; // Show all unique locations when focused on blank input
    return (
      loc.city.toLowerCase().includes(term) ||
      loc.country.toLowerCase().includes(term) ||
      loc.state.toLowerCase().includes(term)
    );
  });

  return (
    <>
      {/* Overlay when search is expanded */}
      {isSearchExpanded && (
        <div className="fixed inset-0 bg-black/20 z-40 animate-in fade-in transition-opacity" />
      )}

      <header className={`sticky top-0 z-50 w-full bg-surface transition-all duration-300 ${isSearchExpanded ? 'pb-8 pt-4 shadow-md' : 'py-4 shadow-[0_8px_6px_-6px_rgba(0,0,0,0.05)]'}`}>
        <div className={`flex justify-between items-start w-full px-margin-mobile md:px-margin-desktop ${variant === "detail" ? "max-w-[1280px]" : "max-w-[1440px]"} mx-auto relative h-12`}>

          {/* Logo */}
          <div className="flex items-center h-full">
            <Link href="/" className="text-headline-md font-headline-md font-bold text-primary dark:text-primary-fixed-dim">
              LuxeStay
            </Link>
          </div>

          {/* Search Area */}
          <div
            ref={searchRef}
            className={`hidden md:flex flex-col items-center absolute left-1/2 -translate-x-1/2 top-0 transition-all duration-300 ${isSearchExpanded ? 'w-[800px]' : 'w-auto'}`}
          >
            {/* Search Pill (Collapsed State) */}
            <div
              onClick={() => setIsSearchExpanded(true)}
              className={`flex items-center bg-surface-container-lowest border border-surface-container rounded-full px-2 py-2 cursor-pointer transition-all duration-300 ${isSearchExpanded ? 'opacity-0 scale-90 pointer-events-none absolute' : 'opacity-100 shadow-soft hover:shadow-md'}`}
            >
              <div className="px-4 border-r border-surface-container">
                <span className="font-label-md text-label-md text-on-surface font-semibold">
                  {activeLocation ? activeLocation : "Anywhere"}
                </span>
              </div>
              <div className="px-4 border-r border-surface-container">
                <span className="font-label-md text-label-md text-on-surface font-semibold">Any week</span>
              </div>
              <div className="px-4 text-on-surface-variant flex items-center gap-3">
                <span className="font-body-sm text-body-sm">
                  {activeGuests ? `${activeGuests} guest${activeGuests !== "1" ? "s" : ""}` : "Add guests"}
                </span>
                <button type="button" className="bg-primary text-on-primary w-8 h-8 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-sm icon-fill">search</span>
                </button>
              </div>
            </div>

            {/* Expanded Search Bar */}
            <form
              onSubmit={handleSearch}
              className={`flex items-center bg-surface-container-lowest border border-surface-container rounded-full shadow-lg transition-all duration-300 transform origin-top ${isSearchExpanded ? 'opacity-100 scale-100 translate-y-2' : 'opacity-0 scale-90 pointer-events-none absolute top-0'}`}
            >
              <div className="flex flex-col px-8 py-3 hover:bg-surface-container-low rounded-full cursor-pointer w-[250px] relative">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Where</span>
                <input 
                  type="text" 
                  placeholder="Search destinations" 
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    setShowLocationDropdown(true);
                  }}
                  onFocus={() => setShowLocationDropdown(true)}
                  className="bg-transparent border-none outline-none font-body-md text-on-surface placeholder:text-surface-dim w-full" 
                />

                {/* Floating Autocomplete Dropdown */}
                {showLocationDropdown && (filteredLocations.length > 0 || location.trim() !== "") && (
                  <div className="absolute top-[110%] left-0 w-[300px] max-h-[300px] overflow-y-auto bg-surface border border-surface-container rounded-2xl shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    {filteredLocations.map((loc, index) => (
                      <div
                        key={index}
                        onClick={(e) => {
                          e.stopPropagation();
                          setLocation(`${loc.city}, ${loc.country}`);
                          setShowLocationDropdown(false);
                        }}
                        className="px-4 py-3 hover:bg-surface-container-low flex items-center gap-3 cursor-pointer text-on-surface transition-colors"
                      >
                        <span className="material-symbols-outlined text-on-surface-variant text-xl">location_on</span>
                        <div className="flex flex-col text-left">
                          <span className="font-body-md font-semibold text-sm leading-tight text-on-surface">{loc.city}, {loc.state}</span>
                          <span className="font-body-sm text-on-surface-variant text-xs">{loc.country}</span>
                        </div>
                      </div>
                    ))}
                    {filteredLocations.length === 0 && (
                      <div className="px-4 py-3 text-on-surface-variant text-sm flex items-center gap-2">
                        <span className="material-symbols-outlined">search_off</span>
                        <span>Search for &quot;{location}&quot;</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="h-8 w-px bg-surface-container" />
              <div className="flex flex-col px-6 py-3 hover:bg-surface-container-low rounded-full cursor-pointer w-[180px] relative">
                <label htmlFor="navbar-check-in" className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase mb-1 cursor-pointer">Check in</label>
                <input
                  id="navbar-check-in"
                  type="date"
                  value={checkIn}
                  min={mounted ? new Date().toISOString().split("T")[0] : undefined}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="bg-transparent border-none outline-none font-body-md text-on-surface w-full cursor-pointer text-sm font-semibold h-6"
                />
              </div>
              <div className="h-8 w-px bg-surface-container" />
              <div className="flex flex-col px-6 py-3 hover:bg-surface-container-low rounded-full cursor-pointer w-[180px] relative">
                <label htmlFor="navbar-check-out" className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase mb-1 cursor-pointer">Check out</label>
                <input
                  id="navbar-check-out"
                  type="date"
                  value={checkOut}
                  min={checkIn ? checkIn : (mounted ? new Date().toISOString().split("T")[0] : undefined)}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="bg-transparent border-none outline-none font-body-md text-on-surface w-full cursor-pointer text-sm font-semibold h-6"
                />
              </div>
              <div className="h-8 w-px bg-surface-container" />
              <div className="flex items-center justify-between pr-2 flex-grow">
                <div className="flex flex-col px-8 py-3 hover:bg-surface-container-low rounded-full cursor-pointer w-[150px]">
                  <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Who</span>
                  <input 
                    type="number" 
                    min="1"
                    placeholder="Add guests" 
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="bg-transparent border-none outline-none font-body-md text-on-surface placeholder:text-surface-dim w-full"
                  />
                </div>
                <button type="submit" className="bg-primary hover:bg-surface-tint text-on-primary px-6 py-3 rounded-full flex items-center gap-2 font-label-md transition-colors shadow-sm ml-2 shrink-0 z-10">
                  <span className="material-symbols-outlined text-md icon-fill">search</span>
                  <span>Search</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4 h-full relative z-10" ref={accountMenuRef}>
            <Link className={`hidden font-label-md text-label-md text-on-surface font-semibold hover:bg-surface-container-low px-4 py-2 rounded-full transition-colors ${isSearchExpanded ? '' : 'md:block'}`}
              href={session?.user && (session.user as any).isHost ? "/host" : "/become-host"}>
              {session?.user && (session.user as any).isHost ? "Host Portal" : "LuxeStay your home"}
            </Link>
            <button type="button" className="w-10 h-10 rounded-full hover:bg-surface-container-low flex items-center justify-center transition-colors text-on-surface">
              <span className="material-symbols-outlined">language</span>
            </button>
            
            {/* Account Session Button */}
            {!mounted ? (
              <div className="w-[120px] h-10 bg-surface-container animate-pulse rounded-full shrink-0" />
            ) : session ? (
              <div 
                onClick={() => setIsAccountDropdownOpen(prev => !prev)}
                className="flex items-center gap-2 border border-surface-container rounded-full px-3 py-2 hover:shadow-md transition-shadow bg-surface cursor-pointer relative shrink-0"
              >
                <span className="material-symbols-outlined text-on-surface-variant text-[20px]">menu</span>
                {session.user?.image ? (
                  <Image 
                    src={session.user.image}
                    alt={session.user.name || "Avatar"} 
                    width={24} 
                    height={24} 
                    className="rounded-full object-cover border border-surface-variant" 
                  />
                ) : (
                  <span className="material-symbols-outlined icon-fill text-on-surface-variant text-[24px]">account_circle</span>
                )}

                {/* Account Dropdown Modal */}
                {isAccountDropdownOpen && (
                  <div 
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 top-[110%] w-[240px] bg-surface border border-surface-container rounded-2xl shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200 text-left"
                  >
                    <div className="px-4 py-3 border-b border-surface-variant">
                      <p className="font-label-md text-label-md text-on-surface truncate font-semibold">Hello, {session.user?.name}</p>
                      <p className="font-body-sm text-xs text-on-surface-variant truncate">{session.user?.email}</p>
                    </div>
                    {session.user && (session.user as any).isHost && (
                      <Link href="/host" className="block px-4 py-3 font-body-md text-body-md text-primary font-semibold hover:bg-surface-container-low transition-colors">
                        Host Dashboard
                      </Link>
                    )}
                    <Link href="#" className="block px-4 py-3 font-body-md text-body-md text-on-surface hover:bg-surface-container-low transition-colors">
                      Messages
                    </Link>
                    <Link href="/bookings" className="block px-4 py-3 font-body-md text-body-md text-on-surface hover:bg-surface-container-low transition-colors">
                      My Bookings
                    </Link>
                    <Link href="/wishlists" className="block px-4 py-3 font-body-md text-body-md text-on-surface hover:bg-surface-container-low transition-colors">
                      Wishlists
                    </Link>
                    <div className="h-px bg-surface-variant my-1" />
                    <button 
                      type="button" 
                      onClick={() => signOut()}
                      className="w-full text-left block px-4 py-3 font-body-md text-body-md text-error hover:bg-surface-container-low transition-colors cursor-pointer"
                    >
                      Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link 
                href="/auth" 
                className="bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md px-5 py-2.5 rounded-full shadow-soft hover:shadow-md transition-all hover:scale-105 active:scale-95 block shrink-0"
              >
                Log in / Sign up
              </Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}

export default function Navbar(props: NavbarProps) {
  return (
    <Suspense fallback={
      <header className="sticky top-0 z-50 w-full bg-surface/90 backdrop-blur-md border-b border-surface-container/40 transition-all duration-300 animate-pulse">
        <div className="mx-auto max-w-[1440px] px-margin-mobile md:px-margin-desktop h-20 flex items-center justify-between" />
      </header>
    }>
      <NavbarContent {...props} />
    </Suspense>
  );
}
