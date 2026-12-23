
"use client";

import Link from "next/link";
import { motion } from "motion/react";
import LogoutButton from "@/components/auth/LogoutButton";

type ParkingListing = {
  id: string;
  title: string;
  status: string;
  parkingType: string;
  hourlyPrice: unknown;
  dailyPrice: unknown;
  createdAt: string;
  city: { name: string };
  locality: { name: string } | null;
  images: { imageUrl: string }[];
};

type DashboardExperienceProps = {
  firstName: string;
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  paused: number;
  drafts: number;
  pendingBookings?: number;
  isAdmin?: boolean;
  listings: ParkingListing[];
};

const spring = {
  type: "spring",
  stiffness: 160,
  damping: 20,
} as const;

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    APPROVED: "bg-emerald-100 text-emerald-800",
    PENDING: "bg-amber-100 text-amber-800",
    REJECTED: "bg-rose-100 text-rose-800",
    PAUSED: "bg-stone-200 text-stone-700",
    DRAFT: "bg-blue-100 text-blue-800",
  };

  return (
    <span
      className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
        styles[status] ?? "bg-stone-100 text-stone-700"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

function formatPrice(value: unknown) {
  if (value === null || value === undefined || value === "") return null;

  const amount = Number(value);

  return Number.isFinite(amount)
    ? amount.toLocaleString("en-IN")
    : null;
}

export default function DashboardExperience({
  firstName,
  total = 0,
  approved = 0,
  pending = 0,
  rejected = 0,
  paused = 0,
  drafts = 0,
  pendingBookings = 0,
  isAdmin = false,
  listings = [],
}: DashboardExperienceProps) {
  const attention = rejected + paused;
  const progress = total > 0 ? Math.round((approved / total) * 100) : 0;

  return (
    <main className="min-h-screen bg-[#F5F7F2] pb-10 text-[#14271E]">

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#E5EADF] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1250px] items-center justify-between gap-3 px-4 py-3.5 sm:px-8 sm:py-4">

          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#173B2B] text-base font-black text-[#D9FF57] sm:h-10 sm:w-10 sm:text-lg">
              P.
            </div>

            <div className="min-w-0">
              <p className="truncate text-base font-black tracking-[0.1em] sm:text-lg sm:tracking-[0.12em]">
                PARKNEAR<span className="text-[#91B94A]">.</span>
              </p>
              <p className="hidden text-[8px] font-bold tracking-[0.2em] text-[#849087] sm:block">
                YOUR PARKING WORLD
              </p>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard/bookings"
              className="hidden items-center gap-2 rounded-xl border border-[#DCE4D7] bg-[#F5F7F2] px-4 py-2.5 text-xs font-bold text-[#173B2B] transition hover:bg-[#E7EFE1] sm:inline-flex"
            >
              Bookings
              {pendingBookings > 0 && (
                <span className="rounded-full bg-[#173B2B] px-2 py-0.5 text-[10px] font-black text-[#D9FF57]">
                  {pendingBookings}
                </span>
              )}
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className="hidden items-center rounded-xl bg-[#263CEB] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1D30C7] sm:inline-flex"
              >
                Admin
              </Link>
            )}
            <div className="hidden text-right md:block">
              <p className="text-xs font-bold">Welcome back</p>
              <p className="text-[10px] text-[#879487]">{firstName}</p>
            </div>
            <LogoutButton />
          </div>

        </div>

        {/* Mobile quick navigation strip */}
        <div className="flex gap-2 overflow-x-auto border-t border-[#EDF1E8] px-4 py-2.5 sm:hidden">
          <Link
            href="/find-parking"
            className="shrink-0 rounded-full bg-[#173B2B] px-3.5 py-1.5 text-xs font-bold text-[#D9FF57]"
          >
            Find Parking
          </Link>
          <Link
            href="/dashboard/listings"
            className="shrink-0 rounded-full border border-[#DCE4D7] bg-[#F5F7F2] px-3.5 py-1.5 text-xs font-bold text-[#173B2B]"
          >
            My Spaces
          </Link>
          <Link
            href="/dashboard/bookings"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DCE4D7] bg-[#F5F7F2] px-3.5 py-1.5 text-xs font-bold text-[#173B2B]"
          >
            Bookings
            {pendingBookings > 0 && (
              <span className="rounded-full bg-[#173B2B] px-1.5 py-0.5 text-[10px] font-black text-[#D9FF57]">
                {pendingBookings}
              </span>
            )}
          </Link>
          {isAdmin && (
            <Link
              href="/admin"
              className="shrink-0 rounded-full bg-[#263CEB] px-3.5 py-1.5 text-xs font-bold text-white"
            >
              Admin
            </Link>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-[1250px] px-5 sm:px-8">

        {/* Welcome */}
        <section className="py-9 sm:py-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#829080]">
              YOUR PARKNEAR
            </p>

            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Good day, {firstName}!
              <span className="ml-2 text-[#91B94A]">✳</span>
            </h1>

            <p className="mt-2 text-sm text-[#7C897F]">
              Where are we going today?
            </p>
          </motion.div>
        </section>

        {/* Main actions */}
        <section className="grid gap-5 sm:grid-cols-2">

          <Link href="/find-parking" className="group">
            <motion.div
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              transition={spring}
              className="flex h-full min-h-[205px] flex-col justify-between rounded-[24px] bg-[#173B2B] p-7 text-white shadow-sm transition-shadow hover:shadow-xl sm:p-8"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D9FF57] text-2xl text-[#173B2B]">
                  ⌖
                </div>

                <span className="text-2xl text-[#D9FF57] transition-transform group-hover:translate-x-1">
                  ↗
                </span>
              </div>

              <div className="mt-8">
                <h2 className="text-2xl font-black">
                  Find Parking
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-[#C1D0C4]">
                  Discover available parking spaces near your destination.
                </p>
                <p className="mt-5 text-xs font-bold text-[#D9FF57]">
                  Explore parking spaces →
                </p>
              </div>
            </motion.div>
          </Link>

          <Link href="/dashboard/listings" className="group">
            <motion.div
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              transition={spring}
              className="flex h-full min-h-[205px] flex-col justify-between rounded-[24px] border border-[#DDE6D8] bg-white p-7 shadow-sm transition-shadow hover:shadow-xl sm:p-8"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF1E4] text-2xl text-[#315D40]">
                  ⌂
                </div>

                <span className="text-2xl text-[#91B94A] transition-transform group-hover:translate-x-1">
                  ↗
                </span>
              </div>

              <div className="mt-8">
                <h2 className="text-2xl font-black">
                  My Space
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-[#7F8D80]">
                  List and manage your parking spaces in one place.
                </p>
                <p className="mt-5 text-xs font-bold text-[#315D40]">
                  Manage my spaces →
                </p>
              </div>
            </motion.div>
          </Link>

        </section>

        {/* Parking space overview */}
        <section className="mt-12">

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#879487]">
                YOUR SPACE CONTROL
              </p>
              <h2 className="mt-2 text-2xl font-black">
                Parking overview
              </h2>
            </div>

            <Link
              href="/dashboard/listings"
              className="text-xs font-bold text-[#315D40] hover:underline"
            >
              View all →
            </Link>
          </div>

          <div className="rounded-[24px] border border-[#E1E8DD] bg-white p-6 sm:p-8">

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">Listing approval</p>
                <p className="mt-1 text-xs text-[#879487]">
                  Overview of your parking spaces
                </p>
              </div>

              <span className="rounded-full bg-[#EAF2E4] px-3 py-2 text-xs font-black text-[#315D40]">
                {progress}% approved
              </span>
            </div>

            <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-[#EDF0E9]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-[#91B94A] to-[#D9FF57]"
              />
            </div>

            <div className="mt-7 grid grid-cols-2 gap-6 sm:grid-cols-4">

              {[
                { label: "Total spaces", value: total },
                { label: "Approved", value: approved },
                { label: "Pending", value: pending },
                { label: "Needs attention", value: attention },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#929D94]">
                    {item.label}
                  </p>
                  <p className="mt-2 text-3xl font-black tabular-nums">
                    {item.value}
                  </p>
                </div>
              ))}

            </div>

            {(drafts > 0 || rejected > 0 || paused > 0) && (
              <div className="mt-6 flex flex-wrap gap-3 border-t border-[#EDF0EA] pt-5 text-xs font-semibold text-[#879487]">
                {drafts > 0 && <span>{drafts} drafts</span>}
                {rejected > 0 && <span>{rejected} rejected</span>}
                {paused > 0 && <span>{paused} paused</span>}
              </div>
            )}

            <div className="mt-6 border-t border-[#EDF0EA] pt-5">
              <p className="text-sm font-bold">
                {attention > 0
                  ? "Some spaces need your attention"
                  : pending > 0
                    ? "Your spaces are under review"
                    : total > 0
                      ? "Your parking spaces are looking good"
                      : "Ready to list your first parking space?"}
              </p>

              <p className="mt-1 text-xs leading-6 text-[#879487]">
                {attention > 0
                  ? `${attention} space(s) need attention. Check their status to see what needs to be done.`
                  : pending > 0
                    ? `${pending} space(s) are waiting for approval.`
                    : total > 0
                      ? "You can add more spaces whenever you are ready."
                      : "Share your unused parking space with drivers in your neighbourhood."}
              </p>

              <Link
                href="/dashboard/listings/new"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#789287] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#28563D]"
              >
                + Add parking space
              </Link>
            </div>

          </div>
        </section>

        {/* Your listings */}
        <section className="mt-12">

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#879487]">
                YOUR COLLECTION
              </p>
              <h2 className="mt-2 text-2xl font-black">
                Your parking spaces
              </h2>
            </div>

            {listings.length > 0 && (
              <Link
                href="/dashboard/listings"
                className="text-xs font-bold text-[#315D40] hover:underline"
              >
                Manage all →
              </Link>
            )}
          </div>

          {listings.length === 0 ? (

            <div className="rounded-[24px] border border-dashed border-[#C8D4C4] bg-white px-6 py-12 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E7EFDF] text-3xl text-[#315D40]">
                ⌂
              </div>

              <h3 className="mt-5 text-lg font-black">
                Your first space starts here.
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#849087]">
                Have an unused parking space? Add it to PARKNEAR and make it available to drivers.
              </p>

              <Link
                href="/dashboard/listings/new"
                className="mt-6 inline-flex rounded-xl bg-[#789287] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#28563D]"
              >
                Add my parking space
              </Link>

            </div>

          ) : (

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

              {listings.slice(0, 6).map((listing, index) => {
                const hourly = formatPrice(listing.hourlyPrice);
                const daily = formatPrice(listing.dailyPrice);

                return (
                  <motion.article
                    key={listing.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -3 }}
                    className="group overflow-hidden rounded-[22px] border border-[#E1E8DD] bg-white shadow-sm transition hover:shadow-lg"
                  >

                    <div className="relative h-44 overflow-hidden bg-[#E8EFE3]">

                      {listing.images[0] ? (
                        <div
                          role="img"
                          aria-label={listing.title}
                          className="h-full w-full bg-cover bg-center transition duration-500 group-hover:scale-105"
                          style={{
                            backgroundImage: `url("${listing.images[0].imageUrl}")`,
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <span className="text-6xl font-black text-[#315D40]/30">
                            P.
                          </span>
                        </div>
                      )}

                      <div className="absolute right-3 top-3">
                        <StatusBadge status={listing.status} />
                      </div>

                    </div>

                    <div className="p-5">

                      <h3 className="truncate text-lg font-black">
                        {listing.title}
                      </h3>

                      <p className="mt-2 text-xs text-[#849087]">
                        ⌖ {listing.locality?.name ?? "Location not specified"},{" "}
                        {listing.city.name}
                      </p>

                      <div className="mt-5 flex items-center justify-between border-t border-[#EDF0EA] pt-4">

                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-wider text-[#929D94]">
                            PARKING TYPE
                          </p>
                          <p className="mt-1 text-xs font-bold">
                            {listing.parkingType.replaceAll("_", " ")}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-[9px] font-bold uppercase tracking-wider text-[#929D94]">
                            PRICE
                          </p>
                          <p className="mt-1 text-sm font-black text-[#315D40]">
                            {hourly
                              ? `₹${hourly}/hr`
                              : daily
                                ? `₹${daily}/day`
                                : "Not set"}
                          </p>
                        </div>

                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#EDF0EA] pt-4">

                        <span className="text-[10px] text-[#929D94]">
                          Added{" "}
                          {new Date(listing.createdAt).toLocaleDateString("en-IN")}
                        </span>

                        <Link
                          href="/dashboard/listings"
                          className="text-xs font-bold text-[#315D40] hover:underline"
                        >
                          Manage →
                        </Link>

                      </div>

                    </div>

                  </motion.article>
                );
              })}

            </div>
          )}

        </section>

        {/* Footer */}
        <footer className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[#E0E7DB] py-6">
          <p className="text-[10px] font-black tracking-[0.15em] text-[#536357]">
            PARKNEAR<span className="text-[#91B94A]">.</span>
          </p>
          <p className="text-xs text-[#929D94]">
            Better parking. Better neighbourhoods.
          </p>
        </footer>

      </div>
    </main>
  );
}
