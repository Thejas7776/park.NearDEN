export const instant = false;
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import DashboardExperience from "@/components/dashboard/DashboardExperience";



export default async function DashboardPage() {
  const user = await requireUser();

  const [total, approved, pending, rejected, paused, pendingBookings, listings] =
    await Promise.all([
      prisma.parkingListing.count({
        where: { homeownerId: user.id },
      }),
      prisma.parkingListing.count({
        where: { homeownerId: user.id, status: "APPROVED" },
      }),
      prisma.parkingListing.count({
        where: { homeownerId: user.id, status: "PENDING" },
      }),
      prisma.parkingListing.count({
        where: { homeownerId: user.id, status: "REJECTED" },
      }),
      prisma.parkingListing.count({
        where: { homeownerId: user.id, status: "PAUSED" },
      }),
      prisma.booking.count({
        where: {
          listing: { homeownerId: user.id },
          status: "PENDING",
        },
      }),
      prisma.parkingListing.findMany({
        where: { homeownerId: user.id },
        include: {
          locality: { select: { name: true } },
          city: { select: { name: true } },
          images: {
            orderBy: { displayOrder: "asc" },
            take: 1,
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);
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
    <main className="min-h-screen bg-[#F5F7F1] text-[#17251D] lg:flex">

      {/* SIDEBAR */}
      <aside className="relative z-10 flex w-full shrink-0 flex-col overflow-hidden bg-[#10251D] text-white lg:sticky lg:top-0 lg:h-screen lg:w-[250px]">
        <div className="pointer-events-none absolute -right-24 top-28 h-64 w-64 rounded-full border border-[#D9FF57]/10" />

        <div className="relative flex items-center justify-between border-b border-white/10 px-6 py-6">
          <Link href="/" className="group">
            <p className="text-xl font-black tracking-[0.12em]">
              PARK<span className="text-[#D9FF57]">NEAR.</span>
            </p>
            <p className="mt-1 text-[9px] font-bold tracking-[0.24em] text-[#91A69A]">
              SPACE FOR EVERY JOURNEY
            </p>
          </Link>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D9FF57] font-black text-[#10251D]">
            P
          </div>
        </div>

        <div className="relative px-5 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#849B8D]">
            YOUR WORKSPACE
          </p>

          <nav className="flex gap-2 overflow-x-auto lg:flex-col">
            <Link
              href="/dashboard"
              className="flex shrink-0 items-center gap-3 rounded-xl bg-[#D9FF57] px-4 py-3.5 text-sm font-bold text-[#10251D] transition duration-300 hover:translate-x-1"
            >
              <span className="text-lg">◈</span>
              Overview
            </Link>

            <Link
              href="/dashboard/listings"
              className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-[#B5C7BA] transition duration-300 hover:translate-x-1 hover:bg-white/10 hover:text-white"
            >
              <span className="text-lg">▦</span>
              My parking spaces
            </Link>

            <Link
              href="/dashboard/listings/new"
              className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-[#B5C7BA] transition duration-300 hover:translate-x-1 hover:bg-white/10 hover:text-white"
            >
              <span className="text-lg">＋</span>
              Add a space
            </Link>

            <Link
              href="/dashboard/bookings"
              className="flex shrink-0 items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-[#B5C7BA] transition duration-300 hover:translate-x-1 hover:bg-white/10 hover:text-white"
            >
              <span className="flex items-center gap-3">
                <span className="text-lg">◷</span>
                Bookings
              </span>
              {pendingBookings > 0 && (
                <span className="rounded-full bg-[#D9FF57] px-2 py-0.5 text-[10px] font-black text-[#10251D]">
                  {pendingBookings}
                </span>
              )}
            </Link>

            <Link
              href="/find-parking"
              className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-[#B5C7BA] transition duration-300 hover:translate-x-1 hover:bg-white/10 hover:text-white"
            >
              <span className="text-lg">⌖</span>
              Explore parking
            </Link>
          </nav>
        </div>

        <div className="relative mt-auto hidden p-5 lg:block">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9FF57] text-xl text-[#10251D]">
              ✦
            </div>
            <p className="mt-4 text-sm font-bold">
              Have an unused space?
            </p>
            <p className="mt-2 text-xs leading-5 text-[#A5B8AA]">
              Give it a purpose. Help someone find convenient parking nearby.
            </p>
            <Link
              href="/dashboard/listings/new"
              className="mt-4 inline-flex text-xs font-bold text-[#D9FF57] transition hover:gap-2"
            >
              List your space →
            </Link>
          </div>
          <p className="mt-5 px-1 text-[9px] tracking-[0.16em] text-[#71887A]">
            PARKNEAR · HOMEOWNER
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="min-w-0 flex-1 px-5 py-6 sm:px-8 lg:px-11 lg:py-9">

        {/* TOP BAR */}
        <header className="parknear-reveal flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#849087]">
              HOMEOWNER / OVERVIEW
            </p>
            <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
              Welcome back, {firstName}
              <span className="ml-2">✦</span>
            </h1>
            <p className="mt-1 text-sm text-[#78847B]">
              Heres whats happening with your parking spaces.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/listings/new"
              className="parknear-button inline-flex items-center gap-2 rounded-xl bg-[#D9FF57] px-5 py-3.5 text-sm font-black text-[#10251D] shadow-[0_6px_20px_rgba(145,174,58,0.15)] hover:shadow-[0_10px_28px_rgba(145,174,58,0.25)]"
            >
              <span className="text-xl">+</span>
              Add a space
            </Link>
            <LogoutButton />
          </div>
        </header>

        {/* HERO */}
        <section className="parknear-reveal parknear-delay-1 relative mt-8 overflow-hidden rounded-[28px] bg-[#153A2B] p-7 text-white sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border border-[#D9FF57]/15" />
          <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border border-[#D9FF57]/15" />
          <div className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-[#D9FF57]/10 blur-3xl" />

          <div className="relative z-10 grid items-center gap-9 lg:grid-cols-[1fr_230px]">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D9FF57]/25 bg-[#D9FF57]/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D9FF57]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#D9FF57]" />
                Your neighbourhood. Your opportunity.
              </span>

              <h2 className="mt-6 text-3xl font-black leading-[1.12] tracking-tight sm:text-5xl">
                Every empty space
                <br />
                has a <span className="text-[#D9FF57]">purpose.</span>
              </h2>

              <p className="mt-4 max-w-md text-sm leading-7 text-[#C0D0C5]">
                Turn unused parking into a useful neighbourhood resource.
                Add your space and help drivers park with ease.
              </p>

              <Link
                href="/dashboard/listings/new"
                className="parknear-button mt-7 inline-flex items-center gap-3 rounded-xl bg-[#D9FF57] px-6 py-4 text-sm font-black text-[#10251D] hover:shadow-[0_12px_35px_rgba(217,255,87,0.2)]"
              >
                List my parking space
                <span className="text-lg">↗</span>
              </Link>
            </div>

            {/* VISUAL PARKING ILLUSTRATION */}
            <div className="relative mx-auto hidden h-[205px] w-[205px] items-center justify-center lg:flex">
              <div className="absolute inset-0 animate-[spin_30s_linear_infinite] rounded-full border border-dashed border-[#D9FF57]/30" />
              <div className="absolute inset-5 rounded-full border border-[#D9FF57]/20" />
              <div className="absolute inset-10 rounded-full bg-[#D9FF57]/[0.07] shadow-[0_0_70px_rgba(217,255,87,0.12)]" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-[30px] border border-[#D9FF57]/30 bg-[#D9FF57] text-5xl font-black text-[#153A2B] shadow-2xl transition duration-500 hover:rotate-6 hover:scale-110">
                P
              </div>
              <span className="absolute right-5 top-7 h-3 w-3 animate-ping rounded-full bg-[#D9FF57]" />
              <span className="absolute bottom-8 left-5 h-2.5 w-2.5 rounded-full bg-[#D9FF57]" />
            </div>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="parknear-reveal parknear-delay-2 mt-9">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#7A8C7E]">
                YOUR OVERVIEW
              </p>
              <h2 className="mt-2 text-xl font-black tracking-tight sm:text-2xl">
                Your parking at a glance
              </h2>
            </div>
            <span className="text-xs text-[#89958B]">
              Account overview
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((stat, index) => (
              <article
                key={stat.label}
                className={`parknear-card parknear-interactive parknear-reveal parknear-delay-${index + 1} p-5 sm:p-6`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#718077]">
                    {stat.label}
                  </p>
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-xl font-black text-[#17392A] ${stat.color}`}>
                    {stat.icon}
                  </span>
                </div>

                <p className="mt-5 text-4xl font-black tracking-tight tabular-nums">
                  {stat.value}
                </p>

                <p className="mt-1 text-xs text-[#89958B]">
                  {stat.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* PROGRESS AND ATTENTION */}
        <section className="parknear-reveal parknear-delay-2 mt-8 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">

          <article className="parknear-card p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.17em] text-[#849087]">
                  LISTING PROGRESS
                </p>
                <h2 className="mt-2 text-lg font-black">
                  Your approval journey
                </h2>
              </div>
              <span className="rounded-full bg-[#EAF1E7] px-3 py-2 text-xs font-bold text-[#315D40]">
                {approved} of {total} approved
              </span>
            </div>

            <div className="mt-7 flex items-center justify-between text-xs font-semibold">
              <span className="text-[#78857C]">Approval progress</span>
              <span className="font-black text-[#244E36]">
                {progress}%
              </span>
            </div>

            <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#EDF0E9]">
              <div
                className="h-full rounded-full bg-[#A7D94D] transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: "Drafts", value: drafts, color: "text-[#6479A8]" },
                { label: "In review", value: pending, color: "text-[#B37A20]" },
                { label: "Approved", value: approved, color: "text-[#27834C]" },
                { label: "Attention", value: attention, color: "text-[#C24B3F]" },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[11px] font-medium text-[#89958B]">
                    {item.label}
                  </p>
                  <p className={`mt-2 text-2xl font-black tabular-nums ${item.color}`}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </article>

          <article className="relative overflow-hidden rounded-[22px] bg-[#E7F0E4] p-6 sm:p-7">
            <div className="pointer-events-none absolute -bottom-12 -right-12 h-40 w-40 rounded-full bg-[#CBE6A5]/60 blur-2xl" />

            <div className="relative">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-xl text-[#315D40]">
                ✦
              </span>
              <h2 className="mt-5 text-lg font-black">
                {attention > 0
                  ? "A little attention needed"
                  : pending > 0
                    ? "You're making progress!"
                    : total > 0
                      ? "Looking good!"
                      : "Your first space awaits"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#66766A]">
                {attention > 0
                  ? `${attention} space${attention === 1 ? "" : "s"} need your attention. Check the status of your listings.`
                  : pending > 0
                    ? `${pending} space${pending === 1 ? " is" : "s are"} waiting for approval. We'll show the status here.`
                    : total > 0
                      ? "Your parking spaces are on your dashboard. Keep adding useful spaces to your neighbourhood."
                      : "List your unused parking space and help drivers find a convenient place to park."}
              </p>

              <Link
                href="/dashboard/listings"
                className="relative mt-5 inline-flex items-center gap-2 text-sm font-black text-[#315D40] transition hover:gap-3"
              >
                View my spaces <span>→</span>
              </Link>
            </div>
          </article>
        </section>

        {/* PARKING SPACES */}
        <section className="parknear-reveal parknear-delay-3 mt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#849087]">
                YOUR COLLECTION
              </p>
              <h2 className="mt-2 text-xl font-black tracking-tight sm:text-2xl">
                My parking spaces
              </h2>
              <p className="mt-1 text-sm text-[#849087]">
                All your listed spaces, in one place.
              </p>
            </div>

            <Link
              href="/dashboard/listings"
              className="text-sm font-bold text-[#315D40] transition hover:underline"
            >
              View all spaces →
            </Link>
          </div>

          {listings.length === 0 ? (
            <div className="parknear-card mt-6 overflow-hidden border-dashed px-6 py-14 text-center sm:py-16">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#E9F1E3] text-4xl text-[#315D40] transition duration-500 hover:rotate-6 hover:scale-110">
                ⌂
              </div>

              <p className="mt-6 text-[10px] font-black uppercase tracking-[0.18em] text-[#789078]">
                A new beginning
              </p>

              <h3 className="mt-3 text-2xl font-black">
                Your first parking space starts here.
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#849087]">
                Got an unused parking spot? List it on PARKNEAR.
                It could help someone in your neighbourhood find parking.
              </p>

              <Link
                href="/dashboard/listings/new"
                className="parknear-button mt-7 inline-flex items-center gap-2 rounded-xl bg-[#173C2C] px-6 py-4 text-sm font-black text-white hover:bg-[#24563D]"
              >
                <span className="text-lg">+</span>
                Create my first listing
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <article
                  key={listing.id}
                  className="parknear-card group overflow-hidden"
                >
                  <div className="parknear-image relative h-48 bg-[#E8EDE5]">
                    {listing.images[0] ? (
                      <div
                        role="img"
                        aria-label={listing.title}
                        className="h-full w-full bg-cover bg-center"
                        style={{
                          backgroundImage: `url("${listing.images[0].imageUrl}")`,
                        }}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#D9FF57] via-[#E9F1E3] to-[#D8E8D9]">
                        <span className="text-6xl font-black text-[#315D40]">
                          P
                        </span>
                      </div>
                    )}

                    <span
                      className={`absolute right-4 top-4 rounded-full px-3 py-2 text-[10px] font-black uppercase tracking-wider ${statusStyle[listing.status] ||
                        "bg-gray-100 text-gray-700"
                        }`}
                    >
                      {listing.status.replaceAll("_", " ")}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="truncate text-lg font-black">
                      {listing.title}
                    </h3>

                    <p className="mt-2 text-sm text-[#829087]">
                      ⌖ {listing.locality?.name ?? "Location not specified"}, {listing.city.name}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EDF0EA] pt-4">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-[#929D94]">
                          PARKING TYPE
                        </p>
                        <p className="mt-1 text-xs font-bold text-[#35483A]">
                          {listing.parkingType.replaceAll("_", " ")}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-[9px] font-bold uppercase tracking-wider text-[#929D94]">
                          PRICE
                        </p>
                        <p className="mt-1 text-sm font-black text-[#315D40]">
                          {listing.hourlyPrice
                            ? `₹${listing.hourlyPrice.toString()}/hr`
                            : listing.dailyPrice
                              ? `₹${listing.dailyPrice.toString()}/day`
                              : "Not set"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#EDF0EA] pt-4">
                      <p className="text-[10px] text-[#929D94]">
                        Added {listing.createdAt.toLocaleDateString("en-IN")}
                      </p>
                      <Link
                        href="/dashboard/listings"
                        className="text-xs font-black text-[#315D40] transition hover:translate-x-1"
                      >
                        Manage →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3E9DF] py-6">
          <p className="text-[10px] font-black tracking-[0.15em] text-[#526358]">
            PARKNEAR <span className="text-[#9DBD48]">·</span> FIND YOUR SPACE.
          </p>
          <p className="text-xs text-[#9AA49B]">
            Better parking. Better neighbourhoods.
          </p>
        </footer>
      </section>
    </main>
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