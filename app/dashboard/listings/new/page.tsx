import Link from "next/link";
import { requireUser } from "@/lib/auth/require-user";
import ListingForm from "@/components/listings/ListingForm";

export const instant = false;

export default async function NewListingPage() {
  const user = await requireUser();
  const firstName = user.fullName.trim().split(/\s+/)[0] || "Host";

  return (
    <main className="min-h-dvh bg-[#F4F2E9] text-[#14271E]">
      {/* Studio Top Bar with Back to Dashboard */}
      <header className="border-b border-[#DFE5D8] bg-[#F4F2E9]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#10251D]/15 bg-white px-4 py-2 text-xs font-black text-[#10251D] shadow-sm transition hover:-translate-x-0.5 hover:bg-[#10251D] hover:text-[#D9FF57] sm:text-sm"
            >
              <span aria-hidden="true">←</span>
              Back to Dashboard
            </Link>

            <Link
              href="/dashboard/listings"
              className="hidden min-h-[40px] items-center rounded-full px-3.5 py-2 text-xs font-bold text-[#536559] transition hover:bg-white sm:inline-flex"
            >
              My Spaces
            </Link>
          </div>

          <span className="rounded-full bg-[#10251D] px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9FF57]">
            PARKCRAFT STUDIO
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-7 sm:px-6 sm:pt-10 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#789200]">
            HEY {firstName.toUpperCase()} · NO BORING FORMS
          </p>
          <h1 className="mt-2 text-3xl font-black leading-[1.08] tracking-tight text-[#10251D] sm:text-5xl">
            Design your bay.
            <br />
            Mint your{" "}
            <span className="relative inline-block">
              parking pass.
              <span className="absolute -bottom-1 left-0 h-2 w-full bg-[#D9FF57]/80 -z-10" />
            </span>
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#5E6E63] sm:text-base">
            Park vehicles directly into the live blueprint, dial your daily
            earning estimate, drop your radar pin, and watch your smart pass
            build itself in real time.
          </p>
        </div>

        <ListingForm />
      </div>
    </main>
  );
}
