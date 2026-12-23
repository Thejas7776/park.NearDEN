import Link from "next/link";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import LogoutButton from "@/components/auth/LogoutButton";
import BookingsManager from "@/components/bookings/BookingsManager";

export const instant = false;

export default async function BookingsPage() {
  const user = await requireUser();

  const [driverBookingsRaw, incomingRequestsRaw] = await Promise.all([
    prisma.booking.findMany({
      where: { driverId: user.id },
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            parkingType: true,
            exactAddress: true,
            city: { select: { name: true } },
            locality: { select: { name: true } },
            homeowner: {
              select: {
                fullName: true,
                phone: true,
              },
            },
          },
        },
        statusHistory: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            previousStatus: true,
            newStatus: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.booking.findMany({
      where: {
        listing: { homeownerId: user.id },
      },
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            parkingType: true,
            city: { select: { name: true } },
            locality: { select: { name: true } },
          },
        },
        driver: {
          select: {
            fullName: true,
            phone: true,
            email: true,
          },
        },
        statusHistory: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            previousStatus: true,
            newStatus: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const driverBookings = driverBookingsRaw.map((booking) => {
    const unlocked =
      booking.status === "CONFIRMED" || booking.status === "COMPLETED";

    return {
      id: booking.id,
      status: booking.status,
      startTime: booking.startTime.toISOString(),
      endTime: booking.endTime.toISOString(),
      priceSnapshot: Number(booking.priceSnapshot),
      createdAt: booking.createdAt.toISOString(),
      listing: {
        id: booking.listing.id,
        title: booking.listing.title,
        parkingType: booking.listing.parkingType,
        city: booking.listing.city.name,
        locality: booking.listing.locality?.name ?? null,
        exactAddress: unlocked ? booking.listing.exactAddress : null,
        homeownerName: booking.listing.homeowner.fullName,
        homeownerPhone: unlocked ? booking.listing.homeowner.phone : null,
      },
      statusHistory: booking.statusHistory.map((item) => ({
        id: item.id,
        previousStatus: item.previousStatus,
        newStatus: item.newStatus,
        createdAt: item.createdAt.toISOString(),
      })),
    };
  });

  const incomingRequests = incomingRequestsRaw.map((booking) => {
    const revealDriver =
      booking.status === "CONFIRMED" || booking.status === "COMPLETED";

    return {
      id: booking.id,
      status: booking.status,
      startTime: booking.startTime.toISOString(),
      endTime: booking.endTime.toISOString(),
      priceSnapshot: Number(booking.priceSnapshot),
      createdAt: booking.createdAt.toISOString(),
      listing: {
        id: booking.listing.id,
        title: booking.listing.title,
        parkingType: booking.listing.parkingType,
        city: booking.listing.city.name,
        locality: booking.listing.locality?.name ?? null,
      },
      driver: {
        fullName: booking.driver.fullName,
        phone: revealDriver ? booking.driver.phone : null,
        email: revealDriver ? booking.driver.email : null,
      },
      statusHistory: booking.statusHistory.map((item) => ({
        id: item.id,
        previousStatus: item.previousStatus,
        newStatus: item.newStatus,
        createdAt: item.createdAt.toISOString(),
      })),
    };
  });

  return (
    <main className="min-h-screen bg-[#F4F2E9] text-[#111713]">
      <header className="border-b border-black/10 bg-[#061B17] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5">
          <Link href="/dashboard" className="text-lg font-black tracking-tight sm:text-xl">
            PARK<span className="text-[#D9FF57]">NEAR</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              href="/dashboard"
              className="text-xs font-medium text-white/80 hover:text-white sm:text-sm"
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/listings"
              className="text-xs font-medium text-white/80 hover:text-white sm:text-sm"
            >
              My Spaces
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#263CEB]">
              BOOKINGS & RESERVATIONS
            </p>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
              Manage every parking stay.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-gray-600">
              Confirm incoming requests for your parking spaces or track your
              upcoming reservations across Mysuru.
            </p>
          </div>

          <Link
            href="/find-parking"
            className="inline-flex w-full items-center justify-center rounded-full bg-[#263CEB] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#192bb8] sm:w-auto"
          >
            + Find a Space
          </Link>
        </div>

        <BookingsManager
          initialIncoming={incomingRequests}
          initialDriverBookings={driverBookings}
        />
      </section>
    </main>
  );
}
