import Link from "next/link";

interface FooterProps {
  variant?: "home" | "detail";
}

export default function Footer({ variant = "home" }: FooterProps) {
  if (variant === "home") {
    return (
      <footer className="w-full py-stack-xl px-margin-mobile md:px-margin-desktop flex flex-col md:flex-row justify-between items-center gap-base bg-surface-container-lowest border-outline-variant">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <span className="font-body-sm text-body-sm text-on-surface-variant ">
            © {new Date().getFullYear()} LuxeStay Inc. All rights reserved.
          </span>
          <div className="flex items-center gap-4">
            <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary decoration-2 transition-opacity opacity-100 hover:opacity-80" href="#">Privacy</Link>
            <span className="text-on-surface-variant hidden md:inline">·</span>
            <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary underline decoration-2 transition-opacity opacity-100 hover:opacity-80" href="#">Terms</Link>
            <span className="text-on-surface-variant hidden md:inline">·</span>
            <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary underline decoration-2 transition-opacity opacity-100 hover:opacity-80" href="#">Sitemap</Link>
            <span className="text-on-surface-variant hidden md:inline">·</span>
            <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary underline decoration-2 transition-opacity opacity-100 hover:opacity-80" href="#">Destinations</Link>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-4 md:mt-0">
          <button className="flex items-center gap-2 text-on-surface hover:text-primary transition-colors">
            <span className="material-symbols-outlined">language</span>
            <span className="font-label-sm text-label-sm font-semibold">English (US)</span>
          </button>
          <button className="flex items-center gap-1 text-on-surface hover:text-primary transition-colors font-label-sm text-label-sm font-semibold">
            $ USD
          </button>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full bg-surface-container py-stack-lg mt-auto">
      <div className="flex flex-col md:flex-row justify-between items-center px-margin-mobile md:px-margin-desktop gap-base w-full max-w-[1440px] mx-auto">
        <span className="font-headline-md text-headline-md font-bold text-primary">LuxeStay</span>
        <div className="flex flex-wrap justify-center gap-stack-md text-on-surface-variant font-body-sm text-body-sm">
          <Link className="hover:underline text-on-surface transition-colors" href="#">Privacy</Link>
          <Link className="hover:underline text-on-surface transition-colors" href="#">Terms</Link>
          <Link className="hover:underline text-on-surface transition-colors" href="#">Sitemap</Link>
          <Link className="hover:underline text-on-surface transition-colors" href="#">Destinations</Link>
          <Link className="hover:underline text-on-surface transition-colors" href="#">Careers</Link>
          <Link className="hover:underline text-on-surface transition-colors" href="#">Support</Link>
        </div>
        <span className="font-body-sm text-body-sm text-on-surface-variant">© {new Date().getFullYear()} LuxeStay Inc. All rights reserved.</span>
      </div>
    </footer>
  );
}
