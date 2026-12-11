export const instant = false;
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import DashboardExperience from "@/components/dashboard/DashboardExperience";



export default async function DashboardPage() {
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
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const approved = listings.filter(
    (item) => item.status === "APPROVED"
  ).length;

  const pending = listings.filter(
    (item) => item.status === "PENDING"
  ).length;

  const rejected = listings.filter(
    (item) => item.status === "REJECTED"
  ).length;

  const paused = listings.filter(
    (item) => item.status === "PAUSED"
  ).length;

  const drafts = listings.filter(
    (item) => item.status === "DRAFT"
  ).length;

  return (
    <DashboardExperience
      firstName={user.fullName.split(" ")[0]}
      total={listings.length}
      approved={approved}
      pending={pending}
      rejected={rejected}
      paused={paused}
      drafts={drafts}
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