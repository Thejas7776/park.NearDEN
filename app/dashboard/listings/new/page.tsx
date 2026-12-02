import { requireUser } from "@/lib/auth/require-user";
import ListingForm from "@/components/listings/ListingForm";

export const instant = false;

export default async function NewListingPage() {
  const user = await requireUser();

  return (
    <main className="min-h-screen bg-[#F5F6F7] px-5 py-12">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold text-[#15191F]">
          List Your Parking Space
        </h1>

        <p className="mt-3 text-[#68717D]">
          Welcome, {user.fullName}. Share your unused parking space with
          drivers across Mysuru.
        </p>

        <ListingForm />
      </div>
    </main>
  );
}