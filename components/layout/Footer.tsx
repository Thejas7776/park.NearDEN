
import Link from "next/link";

const footerLinks = {
  Explore: [
    { label: "Home", href: "/" },
    { label: "Find Parking", href: "/find-parking" },
    { label: "List Your Space", href: "/dashboard/listings/new" },
  ],
  Account: [
    { label: "Sign In", href: "/login" },
    { label: "Get Started", href: "/login" },
  ],
};

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-[#071B17] text-white">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#D9FF57]/[0.06] blur-[110px]" />
        <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-emerald-500/[0.08] blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "radial-gradient(#D9FF57 0.7px, transparent 0.7px)",
            backgroundSize: "24px 24px",
          }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-7 pt-16 sm:px-8 sm:pt-20">
        {/* Main footer */}
        <div className="grid gap-14 lg:grid-cols-[1.5fr_0.7fr_0.7fr]">
          {/* Brand section */}
          <div>
            <Link href="/" className="group inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D9FF57] shadow-[0_0_25px_rgba(217,255,87,0.12)] transition duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(217,255,87,0.3)]">
                <svg
                  viewBox="0 0 40 40"
                  className="h-9 w-9"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M20 4C12.8 4 7 9.8 7 17c0 9.2 13 20 13 20s13-10.8 13-20C33 9.8 27.2 4 20 4Z"
                    fill="#071B17"
                  />
                  <path
                    d="M14 24V13h8a4 4 0 0 1 0 8h-8m0-4h8"
                    stroke="#789200"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div>
                <p className="text-2xl font-black tracking-[-1px]">
                  PARK.<span className="text-[#789200]">NearDEN🏡</span>
                  <span className="text-[#789200]">.</span>
                </p>
                <p className="mt-1 text-[9px] font-bold tracking-[3px] text-[#82978C]">
                  YOUR SPACE. YOUR WAY.
                </p>
              </div>
            </Link>

            <p className="mt-6 max-w-md text-sm leading-7 text-[#9BAEA4]">
              Your neighbourhood, your parking space. Discover convenient
              parking nearby or turn your unused space into an opportunity.
            </p>

            {/* Location identity */}
            <div className="mt-7 inline-flex items-center gap-3 rounded-2xl border border-white/[0.09] bg-white/[0.04] px-4 py-3 transition duration-300 hover:border-[#D9FF57]/30 hover:bg-white/[0.07]">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D9FF57]/10 text-lg">
                📍
              </div>
              <div>
                <p className="text-[9px] font-bold tracking-[2px] text-[#82978C]">
                  STARTING IN
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  Mysuru, Karnataka
                </p>
              </div>
              <span className="ml-2 h-2 w-2 animate-pulse rounded-full bg-[#D9FF57]" />
            </div>
          </div>

          {/* Explore links */}
          <div>
            <h3 className="mb-6 text-xs font-black tracking-[2.5px] text-[#D9FF57]">
              EXPLORE
            </h3>

            <ul className="space-y-4">
              {footerLinks.Explore.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm font-medium text-[#A9B9B1] transition duration-300 hover:translate-x-1 hover:text-[#D9FF57]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[#D9FF57]/40 transition group-hover:bg-[#D9FF57]" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account links */}
          <div>
            <h3 className="mb-6 text-xs font-black tracking-[2.5px] text-[#D9FF57]">
              YOUR ACCOUNT
            </h3>

            <ul className="space-y-4">
              {footerLinks.Account.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm font-medium text-[#A9B9B1] transition duration-300 hover:translate-x-1 hover:text-[#D9FF57]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[#D9FF57]/40 transition group-hover:bg-[#D9FF57]" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Link
                href="/find-parking"
                className="group inline-flex items-center gap-3 rounded-full bg-[#789208] px-5 py-3 text-xs font-black text-[#071B17] transition duration-300 hover:-translate-y-1 hover:shadow-[0_8px_25px_rgba(217,255,87,0.2)]"
              >
                Find your space
                <span className="text-base transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative divider */}
        <div className="my-12 h-px bg-gradient-to-r from-transparent via-[#789200]/20 to-transparent" />

        {/* Bottom footer */}
        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
          <p className="text-center text-xs text-[#71877D] sm:text-left">
            © 2026 PARK.<span className="text-[#789200]">NearDEN🏡</span>. All
            rights reserved.
          </p>

          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#789200]" />
            <p className="text-[9px] font-bold tracking-[2.5px] text-[#91A59C]">
              MADE FOR BETTER NEIGHBOURHOODS
            </p>
          </div>

          <Link
            href="/"
            className="text-xs font-semibold text-[#91A59C] transition hover:text-[#D9FF57]"
          >
            Back to top ↑
          </Link>
        </div>
      </div>
    </footer>
  );
}
