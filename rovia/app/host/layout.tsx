import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import Image from "next/image";
import Link from "next/link";
import { authOptions } from "../api/auth/[...nextauth]/route";
import dbConnect from "../../lib/mongoose";
import User from "../../models/User";
import HostSidebar from "../../components/HostSidebar";

export default async function HostLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/auth?callbackUrl=/host");
  }

  await dbConnect();
  const userId = (session.user as any).id;
  const dbUser = await User.findById(userId).lean();

  if (!dbUser) {
    redirect("/auth");
  }

  if (!dbUser.isHost) {
    redirect("/become-host");
  }

  const hostName = dbUser.name;
  const avatarUrl = dbUser.avatarUrl || "/default-avatar.svg";
  const isSuperhost = !!dbUser.hostProfile?.superhost;

  return (
    <div className="min-h-screen bg-background text-on-background flex font-body-md antialiased">
      {/* Side Navigation for Desktop */}
      <HostSidebar 
        hostName={hostName} 
        avatarUrl={avatarUrl} 
        isSuperhost={isSuperhost} 
      />

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col md:pl-64 min-h-screen">
        {/* Top Header */}
        <header className="flex justify-between items-center px-gutter-mobile md:px-gutter-desktop h-16 w-full bg-surface border-b border-surface-variant sticky top-0 z-30 flex-shrink-0">
          <div className="flex-1 max-w-md">
            {/* Search Input Mock */}
            <div className="relative flex items-center w-full h-10 rounded-xl bg-surface-container-low px-3 focus-within:bg-surface-container-lowest focus-within:ring-1 focus-within:ring-primary transition-all">
              <span className="material-symbols-outlined text-on-surface-variant mr-2 text-[20px]">search</span>
              <input 
                className="bg-transparent border-none outline-none w-full font-body-sm text-body-sm text-on-surface placeholder:text-on-surface-variant focus:ring-0" 
                placeholder="Search listings, bookings, or tasks..." 
                type="text"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4 ml-auto">
            <Link 
              href="/host/listings/new"
              className="bg-primary text-on-primary font-label-md text-label-md px-5 py-2 rounded-xl hover:bg-surface-tint transition-all shadow-sm hover:shadow-md hidden sm:flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Create New Listing</span>
            </Link>

            <button className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-secondary-container/50 transition-all relative">
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-primary rounded-full"></span>
            </button>

            {/* Mobile Nav Button */}
            <div className="md:hidden flex items-center gap-2">
              <Link href="/">
                <Image
                  alt="Host Avatar"
                  src={avatarUrl}
                  width={32}
                  height={32}
                  className="rounded-full object-cover border border-surface-variant"
                />
              </Link>
            </div>
          </div>
        </header>

        {/* Scrollable View Canvas */}
        <main className="flex-1 p-gutter-mobile md:p-gutter-desktop overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
