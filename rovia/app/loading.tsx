import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Loading() {
  return (
    <>
      <Navbar variant="home" />
      <main className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-desktop py-stack-lg">
        {/* Category Bar Skeleton */}
        <div className="flex items-center gap-8 overflow-x-auto no-scrollbar pb-4 mb-stack-md border-b border-surface-container-high">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2 min-w-max pb-2">
              <div className="w-6 h-6 rounded-full bg-surface-variant animate-pulse" />
              <div className="w-16 h-4 rounded bg-surface-variant animate-pulse" />
            </div>
          ))}
        </div>
        {/* Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-desktop mt-stack-lg">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="block">
              <div className="w-full aspect-[4/3] rounded-2xl bg-surface-variant animate-pulse mb-stack-sm" />
              <div className="flex justify-between items-start mb-1">
                <div className="w-32 h-5 bg-surface-variant animate-pulse rounded" />
                <div className="w-8 h-4 bg-surface-variant animate-pulse rounded" />
              </div>
              <div className="w-24 h-4 bg-surface-variant animate-pulse rounded mb-1" />
              <div className="w-20 h-4 bg-surface-variant animate-pulse rounded mb-2" />
              <div className="w-16 h-5 bg-surface-variant animate-pulse rounded" />
            </div>
          ))}
        </div>
      </main>
      <Footer variant="home" />
    </>
  );
}
