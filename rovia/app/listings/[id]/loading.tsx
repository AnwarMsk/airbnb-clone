import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";

export default function Loading() {
  return (
    <>
      <Navbar variant="home" />
      <main className="flex-grow w-full max-w-[1280px] mx-auto px-margin-mobile md:px-margin-desktop py-stack-lg">
        {/* Header Skeleton */}
        <div className="mb-stack-lg flex flex-col gap-stack-sm">
          <div className="w-2/3 h-10 bg-surface-variant animate-pulse rounded" />
          <div className="flex justify-between mt-2">
            <div className="w-1/2 h-5 bg-surface-variant animate-pulse rounded" />
            <div className="w-32 h-8 bg-surface-variant animate-pulse rounded" />
          </div>
        </div>
        {/* Bento Grid Skeleton */}
        <div className="w-full h-[400px] md:h-[500px] rounded-[16px] bg-surface-variant animate-pulse mb-stack-xl" />
        
        {/* Content Skeleton */}
        <div className="flex flex-col lg:flex-row gap-gutter-desktop">
          <div className="w-full lg:w-2/3 flex flex-col gap-stack-lg">
             <div className="w-3/4 h-6 bg-surface-variant animate-pulse rounded" />
             <div className="w-full h-32 bg-surface-variant animate-pulse rounded" />
             <div className="w-full h-40 bg-surface-variant animate-pulse rounded" />
          </div>
          <div className="w-full lg:w-1/3">
             <div className="w-full h-80 bg-surface-variant animate-pulse rounded-[16px]" />
          </div>
        </div>
      </main>
      <Footer variant="home" />
    </>
  );
}
