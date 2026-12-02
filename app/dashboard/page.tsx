
import { requireUser } from "@/lib/auth/require-user";
import LogoutButton from "@/components/auth/LogoutButton";

export const instant = false;

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <main className="min-h-screen bg-[#F5F6F7] px-5 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#15191F]">
              Welcome, {user.fullName}!
            </h1>

            <p className="mt-3 text-[#68717D]">
              Welcome to your park.NearDEN dashboard.
            </p>
          </div>

          <LogoutButton />
        </div>

        <div className="mt-8 rounded-xl border border-[#DCE0E4] bg-white p-6">
          <h2 className="text-xl font-semibold text-[#15191F]">
            Your Parking Dashboard
          </h2>

          <p className="mt-2 text-sm text-[#68717D]">
            Your parking activities and listings will appear here.
          </p>
        </div>
      </div>
    </main>
  );
}
