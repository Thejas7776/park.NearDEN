import Link from "next/link";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import LogoutButton from "@/components/auth/LogoutButton";
import ListingCardActions from "@/components/listings/ListingCardActions";

export const instant = false;

export default async function MyListingsPage() {
  const user = await requireUser();

  const listings = await prisma.parkingListing.findMany({
    where: {
      homeownerId: user.id,
    },
    include: {
      locality: true,
      city: true,
      images: {
        orderBy: {
          displayOrder: "asc",
        },
        take: 1,
      },
      _count: {
        select: {
          bookings: {
            where: { status: "PENDING" },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const approved = listings.filter((item) => item.status === "APPROVED").length;
  const pending = listings.filter((item) => item.status === "PENDING").length;
  const other = listings.length - approved - pending;

  return (
    <main className="min-h-screen bg-[#F4F2E9] text-[#111713]">
      <header className="border-b border-black/10 bg-[#061B17] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5">
          <Link href="/dashboard" className="text-lg font-black tracking-tight sm:text-xl">
            PARK<span className="text-[#D9FF57]">NEAR</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Link href="/dashboard" className="text-xs font-medium text-white/80 hover:text-white sm:text-sm">
              Dashboard
            </Link>
            <Link href="/dashboard/bookings" className="text-xs font-medium text-white/80 hover:text-white sm:text-sm">
              Bookings
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#263CEB]">
              YOUR PARKING PORTFOLIO
            </p>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
              Your spaces.<br />
              Your little corner of opportunity.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-gray-600">
              Manage your parking spaces, track their approval status and
              make unused space useful.
            </p>
          </div>

          <Link
            href="/dashboard/listings/new"
            className="inline-flex w-full items-center justify-center rounded-full bg-[#789200] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#5E7300] sm:w-auto sm:text-base"
          >
            + Add a parking space
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl bg-[#061B17] p-7 text-white">
            <p className="text-sm text-white/60">Total spaces</p>
            <p className="mt-3 text-5xl font-black">{listings.length}</p>
            <p className="mt-4 text-xs text-white/50">Your entire portfolio</p>
          </div>

          <div className="rounded-3xl bg-white p-7">
            <p className="text-sm text-gray-500">Approved spaces</p>
            <p className="mt-3 text-5xl font-black text-[#263CEB]">{approved}</p>
            <p className="mt-4 text-xs text-gray-400">Ready for discovery</p>
          </div>

          <div className="rounded-3xl bg-[#D9FF57] p-7">
            <p className="text-sm text-[#354019]">Awaiting review</p>
            <p className="mt-3 text-5xl font-black">{pending}</p>
            <p className="mt-4 text-xs text-[#58642C]">
              {other} other spaces need attention
            </p>
          </div>
        </div>

        <div className="mt-14 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black">Your parking spaces</h2>
            <p className="mt-1 text-sm text-gray-500">
              Every space you have added to PARKNEAR.
            </p>
          </div>
          <span className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold">
            {listings.length} spaces
          </span>
        </div>

        {listings.length === 0 ? (
          <div className="mt-6 rounded-3xl border-2 border-dashed border-black/15 bg-white/60 px-6 py-16 text-center">
            <div className="text-5xl">🅿️</div>
            <h3 className="mt-5 text-2xl font-black">
              Your first space starts here.
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
              Have an unused driveway, garage or private parking spot?
              Add it to PARKNEAR and let nearby drivers discover it.
            </p>
            <Link
              href="/dashboard/listings/new"
              className="mt-7 inline-flex rounded-full bg-[#789287] px-7 py-4 text-sm font-bold text-white hover:bg-[#192bb8]"
            >
              List your first space
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {listings.map((listing) => (
              <article
                key={listing.id}
                className="overflow-hidden rounded-3xl border border-black/10 bg-white"
              >
                <div className="flex min-h-48 items-center justify-center bg-[#E9EBDD]">
                  {listing.images[0] ? (
                    <img
                      src={listing.images[0].imageUrl}
                      alt={listing.title}
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl">🏡</span>
                  )}
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-black">{listing.title}</h3>
                      <p className="mt-2 text-sm text-gray-500">
                        {listing.locality?.name ?? "Location not specified"}, {listing.city.name}
                      </p>
                    </div>

                    <span className="rounded-full bg-[#F4F2E9] px-3 py-2 text-xs font-bold">
                      {listing.status}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-black/10 pt-4">
                    <span className="text-sm text-gray-500">
                      {listing.parkingType.replace("_", " ")}
                    </span>
                    <span className="font-bold">
                      {listing.hourlyPrice
                        ? `₹${Number(listing.hourlyPrice)}/hr · `
                        : ""}
                      {listing.dailyPrice
                        ? `₹${Number(listing.dailyPrice)}/day`
                        : "Price not set"}
                    </span>
                  </div>

                  <ListingCardActions
                    listingId={listing.id}
                    status={listing.status}
                    pendingBookingsCount={listing._count.bookings}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}