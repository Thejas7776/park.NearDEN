
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-[#E8C989]/15 bg-[#061B17] px-5 py-10 text-white sm:px-8">

      {/* Background glow */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl">

        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">

          {/* Brand */}
          <div>
            <Link href="/" className="inline-block">
              <p className="text-2xl font-black tracking-[0.13em]">
                PARK.<span className="text-[#E8C989]">NearDEN</span>
                <span className="text-[#E8C989]">🏡</span>
              </p>
            </Link>

            <p className="mt-2 max-w-sm text-sm leading-6 text-[#91A59C]">
              Your neighbourhood. Your parking space.
              A smarter way to find parking around you.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-[#B9C9C2]">
            <Link href="/" className="transition hover:text-[#E8C989]">
              Home
            </Link>

            <Link
              href="/#find-parking"
              className="transition hover:text-[#E8C989]"
            >
              Find Parking
            </Link>

            <Link
              href="/#list-space"
              className="transition hover:text-[#E8C989]"
            >
              List Your Space
            </Link>

            <Link href="/login" className="transition hover:text-[#E8C989]">
              Account
            </Link>
          </div>

        </div>

        <div className="my-8 h-px bg-gradient-to-r from-transparent via-[#E8C989]/20 to-transparent" />

        {/* Bottom */}
        <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-[#71877D]">
            © 2026 PARKNEAR. All rights reserved.
          </p>

          <p className="text-xs font-medium tracking-wider text-[#71877D]">
            MADE FOR BETTER NEIGHBOURHOODS
          </p>
        </div>

      </div>
    </footer>
  );
}
