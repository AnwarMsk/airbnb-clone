"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { signOut } from "next-auth/react";

interface HostSidebarProps {
  hostName: string;
  avatarUrl: string;
  isSuperhost: boolean;
}

export default function HostSidebar({ hostName, avatarUrl, isSuperhost }: HostSidebarProps) {
  const pathname = usePathname();

  const links = [
    { name: "Overview", href: "/host", icon: "dashboard" },
    { name: "Listings", href: "/host/listings", icon: "home_work" },
    { name: "Calendar", href: "/host/calendar", icon: "date_range" },
    { name: "Bookings", href: "/host/bookings", icon: "calendar_month" },
    { name: "Reviews", href: "/host/reviews", icon: "rate_review" },
  ];

  return (
    <nav className="fixed left-0 top-0 h-full flex flex-col z-40 w-64 bg-surface border-r border-surface-variant hidden md:flex">
      <div className="p-6">
        <h1 className="font-headline-md text-headline-md font-bold text-primary">Host Portal</h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Premium Management</p>
      </div>
      
      <ul className="flex flex-col gap-2 px-4 flex-1 mt-4">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-150 ${
                  isActive
                    ? "text-primary font-bold border-r-2 border-primary bg-primary/10"
                    : "text-on-surface-variant hover:bg-secondary-container/50 transition-colors"
                }`}
              >
                <span className={`material-symbols-outlined ${isActive ? 'icon-fill' : ''}`}>
                  {link.icon}
                </span>
                <span className="font-label-md text-label-md">{link.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="p-6 mt-auto flex flex-col gap-4 border-t border-surface-variant">
        <Link 
          href="/"
          className="w-full py-2.5 px-4 rounded-xl border border-outline text-on-surface font-label-md text-label-md hover:bg-surface-variant transition-colors flex items-center justify-center gap-2 text-center"
        >
          <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
          Switch to Guest
        </Link>
        
        <div className="flex items-center gap-3 mt-2">
          <Image
            alt="Host Avatar"
            src={avatarUrl || "/default-avatar.svg"}
            width={40}
            height={40}
            className="w-10 h-10 rounded-full object-cover border border-surface-variant"
          />
          <div className="min-w-0 flex-1">
            <p className="font-label-md text-label-md text-on-surface truncate font-semibold">{hostName}</p>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              {isSuperhost ? "Superhost" : "Host"}
            </p>
          </div>
          <button 
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-on-surface-variant hover:text-error transition-colors"
            title="Log out"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
