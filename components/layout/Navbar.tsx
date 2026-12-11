
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth/session";

async function NavbarAuthAction() {
  const user = await getCurrentUser();

  if (user) {
    const firstName = user.fullName.trim().split(/\s+/)[0] || "Account";

    return (
      <div className="flex items-center gap-2.5">
        <Link
          href="/dashboard/bookings"
          className="hidden rounded-xl border border-white/15 px-4 py-2.5 text-xs font-bold text-[#B9C9C2] transition hover:border-[#E8C989]/50 hover:text-[#E8C989] sm:inline-flex"
        >
          Bookings
        </Link>
        <Link
          href="/dashboard"
          className="group inline-flex items-center gap-2 rounded-xl border border-[#E8C989]/30 bg-[#E8C989]/10 px-4 py-2.5 text-sm font-bold text-[#E8C989] transition duration-300 hover:-translate-y-0.5 hover:border-[#E8C989] hover:bg-[#E8C989] hover:text-[#10251E]"
        >
          {firstName}
          <span className="transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    );
  }

  return (
    <Link
      href="/login"
      className="group inline-flex items-center gap-2 rounded-xl border border-[#E8C989]/30 bg-[#E8C989]/10 px-5 py-3 text-sm font-bold text-[#E8C989] transition duration-300 hover:-translate-y-0.5 hover:border-[#E8C989] hover:bg-[#E8C989] hover:text-[#10251E] hover:shadow-[0_8px_25px_rgba(232,201,137,0.15)]"
    >
      Get Started
      <span className="transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </Link>
  );
}

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#E8C989]/10 bg-[#061B17]/90 text-white shadow-[0_8px_35px_rgba(0,0,0,0.18)] backdrop-blur-2xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-[#E8C989]/30 bg-[#E8C989]/10 transition duration-300 group-hover:rotate-6 group-hover:border-[#E8C989]/70 group-hover:shadow-[0_0_25px_rgba(232,201,137,0.2)]">
            <span className="text-2xl text-[#E8C989]">P</span>
            <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </div>

          <div>
            <p className="text-xl font-black tracking-[0.13em] text-white">
              PARK.<span className="text-[#E8C989]">NearDEN🏡</span>
            </p>
            <p className="mt-0.5 text-[9px] font-semibold tracking-[0.24em] text-[#91A59C]">
              FIND YOUR SPACE
            </p>
          </div>
        </Link>

        {/* Navigation */}
        <div className="hidden items-center gap-9 md:flex">
          <Link
            href="/"
            className="text-sm font-medium text-[#B9C9C2] transition hover:text-[#E8C989]"
          >
            Home
          </Link>

          <Link
            href="/find-parking"
            className="text-sm font-medium text-[#B9C9C2] transition hover:text-[#E8C989]"
          >
            Find Parking
          </Link>

          <Link
            href="/dashboard/listings/new"
            className="text-sm font-medium text-[#B9C9C2] transition hover:text-[#E8C989]"
          >
            List Your Space
          </Link>
        </div>

        {/* Auth / Dashboard */}
        <Suspense
          fallback={
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-[#E8C989]/30 bg-[#E8C989]/10 px-5 py-3 text-sm font-bold text-[#E8C989]"
            >
              Get Started →
            </Link>
          }
        >
          <NavbarAuthAction />
        </Suspense>
      </nav>
    </header>
  );
}
