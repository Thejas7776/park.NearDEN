
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type AuthUser = {
  id: string;
  fullName: string;
  email: string;
  isAdmin: boolean;
};

const navigation = [
  { label: "Home", href: "/" },
  { label: "Find Parking", href: "/find-parking" },
  { label: "List Your Space", href: "/dashboard/listings/new" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.authenticated && data.user) {
          setUser(data.user);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-[1000] px-3 pt-3 sm:px-6 sm:pt-4">
      <nav className="relative mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/10 bg-[#071B17]/95 px-4 py-3 text-white shadow-[0_12px_50px_rgba(0,0,0,0.25)] backdrop-blur-2xl sm:px-6">

        {/* Decorative background glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
          <div className="absolute -left-10 -top-16 h-32 w-32 rounded-full bg-[#D9FF57]/10 blur-3xl" />
          <div className="absolute -right-10 -bottom-16 h-32 w-32 rounded-full bg-emerald-400/10 blur-3xl" />
        </div>

        {/* BRAND */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="group relative z-10 flex shrink-0 items-center gap-3"
        >
          <div className="relative flex h-11 w-11 items-center justify-center rounded-[15px] bg-[#D9FF10] shadow-[0_0_25px_rgba(120,146,135,0.15)] transition-all duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(120,146,135,0.4)]">
            <svg
              viewBox="0 0 40 40"
              className="h-8 w-8"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M20 4C12.8 4 7 9.8 7 17c0 9.2 13 20 13 20s13-10.8 13-20C33 9.8 27.2 4 20 4Z"
                fill="#071B17"
              />
              <path
                d="M14 24V13h8a4 4 0 0 1 0 8h-8m0-4h8"
                stroke="#789287"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="22" cy="17" r="1.5" fill="#789287" />
            </svg>
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#071B17] bg-emerald-400" />
          </div>

          <div className="leading-none">
            <div className="text-[19px] font-black tracking-[-0.8px] sm:text-[21px]">
              PARK.<span className="text-[#789200]">NearDEN🏡</span>

            </div>
            <p className="mt-1.5 text-[8px] font-bold tracking-[3px] text-[#8FA69A]">
              YOUR SPACE. YOUR WAY.
            </p>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="relative z-10 hidden items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.04] p-1.5 lg:flex">
          {navigation.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-full px-5 py-3 text-[13px] font-semibold transition-all duration-300 ${active
                    ? "bg-[#D9FF57] text-[#071B17] shadow-none"
                    : "text-[#C2D0C9] hover:bg-white/[0.07] hover:text-white hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
                  }`}
              >
                {item.label}
                {item.label === "Find Parking" && !active && (
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#D9FF57]" />
                )}
              </Link>
            );
          })}
        </div>

        {/* RIGHT ACTIONS */}
        <div className="relative z-10 flex items-center gap-3">
          {user ? (
            <>
              {user.isAdmin && (
                <Link
                  href="/admin"
                  className="hidden items-center rounded-full border border-[#D9FF57]/40 px-4 py-2.5 text-[12px] font-bold text-[#D9FF57] transition hover:bg-[#D9FF57]/10 sm:flex"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/dashboard/bookings"
                className="group hidden items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-bold text-white transition-all duration-300 hover:border-[#D9FF57]/50 hover:bg-white/[0.06] sm:flex"
              >
                Bookings
              </Link>
              <Link
                href="/dashboard"
                className="group relative hidden items-center gap-2 overflow-hidden rounded-full bg-[#D9FF57] px-5 py-2.5 text-[13px] font-black text-[#071B17] shadow-[0_5px_20px_rgba(217,255,87,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(217,255,87,0.3)] sm:flex"
              >
                <span className="relative z-10">
                  {user.fullName.trim().split(/\s+/)[0] || "Dashboard"}
                </span>
                <span className="relative z-10 text-base transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="group hidden items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-[13px] font-bold text-white transition-all duration-300 hover:border-[#D9FF57]/50 hover:bg-white/[0.06] sm:flex"
              >
                Sign in
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  ↗
                </span>
              </Link>

              <Link
                href="/login"
                className="group relative hidden items-center gap-2 overflow-hidden rounded-full bg-[#D9FF57] px-5 py-3 text-[13px] font-black text-[#071B17] shadow-[0_5px_20px_rgba(217,255,87,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(217,255,87,0.3)] sm:flex"
              >
                <span className="relative z-10">Get Started</span>
                <span className="relative z-10 text-base transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
                <span className="absolute inset-0 -translate-x-full bg-white/30 transition-transform duration-500 group-hover:translate-x-0" />
              </Link>
            </>
          )}

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] transition hover:border-[#D9FF57]/40 hover:bg-white/10 sm:ml-1 lg:hidden"
          >
            <div className="flex w-5 flex-col gap-[5px]">
              <span
                className={`h-0.5 w-full rounded-full bg-[#D9FF57] transition-all duration-300 ${menuOpen ? "translate-y-[7px] rotate-45" : ""
                  }`}
              />
              <span
                className={`h-0.5 w-full rounded-full bg-white transition-all duration-300 ${menuOpen ? "opacity-0" : ""
                  }`}
              />
              <span
                className={`h-0.5 w-full rounded-full bg-[#D9FF57] transition-all duration-300 ${menuOpen ? "-translate-y-[7px] -rotate-45" : ""
                  }`}
              />
            </div>
          </button>
        </div>

        {/* MOBILE MENU */}
        <div
          className={`absolute left-0 right-0 top-[calc(100%+10px)] z-50 overflow-hidden rounded-2xl border border-white/10 bg-[#071B17]/[98%] shadow-[0_20px_50px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-all duration-300 lg:hidden ${menuOpen
              ? "visible translate-y-0 opacity-100"
              : "invisible -translate-y-3 opacity-0"
            }`}
          aria-hidden={!menuOpen}
        >
          <div className="p-3">
            <p className="px-3 pb-3 pt-2 text-[9px] font-bold tracking-[3px] text-[#718B7F]">
              EXPLORE PARKNEAR
            </p>

            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => setMenuOpen(false)}
                className={`mb-1 flex items-center justify-between rounded-xl px-4 py-4 text-sm font-semibold transition ${isActive(item.href)
                    ? "bg-[#D9FF57] text-[#071B17]"
                    : "text-[#C2D0C9] hover:bg-white/[0.07] hover:text-white"
                  }`}
              >
                {item.label}
                <span>↗</span>
              </Link>
            ))}

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
              {user ? (
                <>
                  <Link
                    href="/dashboard/bookings"
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl border border-white/15 py-3 text-center text-sm font-bold text-white transition hover:bg-white/10"
                  >
                    Bookings
                  </Link>

                  <Link
                    href={user.isAdmin ? "/admin" : "/dashboard"}
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl bg-[#D9FF57] py-3 text-center text-sm font-black text-[#071B17] transition hover:bg-white"
                  >
                    {user.isAdmin ? "Admin →" : "Dashboard →"}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl border border-white/15 py-3 text-center text-sm font-bold text-white transition hover:bg-white/10"
                  >
                    Sign in
                  </Link>

                  <Link
                    href="/login"
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl bg-[#D9FF57] py-3 text-center text-sm font-black text-[#071B17] transition hover:bg-white"
                  >
                    Get Started →
                  </Link>
                </>
              )}
            </div>

            <p className="pb-1 pt-4 text-center text-[9px] font-semibold tracking-[2px] text-[#718B7F]">
              FIND YOUR SPACE. OWN YOUR JOURNEY.
            </p>
          </div>
        </div>
      </nav>
    </header>
  );
}
