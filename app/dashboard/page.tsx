export const instant = false;

import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import DashboardExperience from "@/components/dashboard/DashboardExperience";

export default async function DashboardPage() {
  const user = await requireUser();

  const [pendingBookings, listings] = await Promise.all([
    prisma.booking.count({
      where: {
        listing: { homeownerId: user.id },
        status: "PENDING",
      },
    }),
    prisma.parkingListing.findMany({
      where: {
        homeownerId: user.id,
      },
      include: {
        locality: { select: { name: true } },
        city: { select: { name: true } },
        images: {
          orderBy: {
            displayOrder: "asc",
          },
          take: 1,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  const approved = listings.filter((item) => item.status === "APPROVED").length;
  const pending = listings.filter((item) => item.status === "PENDING").length;
  const rejected = listings.filter((item) => item.status === "REJECTED").length;
  const paused = listings.filter((item) => item.status === "PAUSED").length;
  const drafts = listings.filter((item) => item.status === "DRAFT").length;

  const firstName = user.fullName.trim().split(/\s+/)[0] || "Homeowner";

  return (
    <DashboardExperience
      firstName={firstName}
      total={listings.length}
      approved={approved}
      pending={pending}
      rejected={rejected}
      paused={paused}
      drafts={drafts}
      pendingBookings={pendingBookings}
      isAdmin={user.isAdmin}
      listings={listings.map((item) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
        hourlyPrice: item.hourlyPrice?.toNumber() ?? null,
        dailyPrice: item.dailyPrice?.toNumber() ?? null,
      }))}
    />
  );
}
