export const instant = false;

import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import LogoutButton from "@/components/auth/LogoutButton";
import AdminModerationConsole from "@/components/admin/AdminModerationConsole";

export default async function AdminPage() {
  await requireAdmin();

  const [listingsRaw, reportsRaw] = await Promise.all([
    prisma.parkingListing.findMany({
      include: {
        city: { select: { name: true } },
        locality: { select: { name: true } },
        homeowner: { select: { fullName: true, email: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    prisma.listingReport.findMany({
      include: {
        reporter: { select: { fullName: true, email: true } },
        listing: {
          select: {
            id: true,
            title: true,
            status: true,
            city: { select: { name: true } },
            locality: { select: { name: true } },
          },
        },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const listings = listingsRaw.map((item) => ({
    id: item.id,
    title: item.title,
    status: item.status,
    parkingType: item.parkingType,
    exactAddress: item.exactAddress,
    dailyPrice: item.dailyPrice !== null ? Number(item.dailyPrice) : null,
    hourlyPrice: item.hourlyPrice !== null ? Number(item.hourlyPrice) : null,
    city: item.city.name,
    locality: item.locality?.name ?? null,
    homeownerName: item.homeowner.fullName,
    homeownerEmail: item.homeowner.email,
    createdAt: item.createdAt.toISOString(),
  }));

  const reports = reportsRaw.map((item) => ({
    id: item.id,
    reason: item.reason,
    description: item.description,
    status: item.status,
    createdAt: item.createdAt.toISOString(),
    reporterName: item.reporter.fullName,
    reporterEmail: item.reporter.email,
    listing: {
      id: item.listing.id,
      title: item.listing.title,
      status: item.listing.status,
      city: item.listing.city.name,
      locality: item.listing.locality?.name ?? null,
    },
  }));

  const pendingCount = listings.filter((l) => l.status === "PENDING").length;
  const approvedCount = listings.filter((l) => l.status === "APPROVED").length;
  const openReportsCount = reports.filter((r) => r.status === "PENDING").length;

  return (
    <main className="min-h-screen bg-[#F4F2E9] text-[#111713]">
      <header className="border-b border-black/10 bg-[#061B17] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5">
          <Link href="/dashboard" className="text-lg font-black tracking-tight sm:text-xl">
            PARK<span className="text-[#D9FF57]">NEAR</span>{" "}
            <span className="ml-2 rounded-full bg-[#D9FF57]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D9FF57]">
              Admin
            </span>
          </Link>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              href="/dashboard"
              className="text-xs font-medium text-white/80 hover:text-white sm:text-sm"
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/bookings"
              className="text-xs font-medium text-white/80 hover:text-white sm:text-sm"
            >
              Bookings
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#263CEB]">
          TRUST &amp; MODERATION
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
          Listing Approvals &amp; Safety Reports
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-600">
          Review newly submitted residential parking spaces before they go live,
          and resolve driver-submitted safety or accuracy reports.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl bg-[#10251D] p-6 text-white">
            <p className="text-xs uppercase tracking-wider text-white/60">
              Pending Approvals
            </p>
            <p className="mt-2 text-4xl font-black text-[#D9FF57]">
              {pendingCount}
            </p>
          </div>
          <div className="rounded-3xl bg-white p-6">
            <p className="text-xs uppercase tracking-wider text-gray-500">
              Open Safety Reports
            </p>
            <p className="mt-2 text-4xl font-black text-rose-700">
              {openReportsCount}
            </p>
          </div>
          <div className="rounded-3xl bg-white p-6">
            <p className="text-xs uppercase tracking-wider text-gray-500">
              Live Approved Spaces
            </p>
            <p className="mt-2 text-4xl font-black text-[#17633A]">
              {approvedCount}
            </p>
          </div>
        </div>

        <AdminModerationConsole listings={listings} reports={reports} />
      </section>
    </main>
  );
}
