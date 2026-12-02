
import Link from "next/link";

export default function Hero() {
  return (
    <section className="bg-[#15191F] px-6 py-16 text-white sm:py-24">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-semibold tracking-wide text-[#C58B60]">
          PARKNEAR
        </p>

        <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-tight sm:text-6xl">
          Find a parking space
          <span className="text-[#C58B60]"> near you.</span>
        </h1>

        <p className="mt-5 max-w-lg text-base leading-7 text-[#B9C2CB]">
          Discover available residential parking spaces or
          list your unused space.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="#find-parking"
            className="rounded-xl bg-[#C58B60] px-6 py-3.5 text-sm font-bold text-[#15191F] transition hover:bg-[#D9A77F]"
          >
            Find Parking
          </Link>

          <Link
            href="#list-space"
            className="rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#C58B60]"
          >
            List Your Space
          </Link>
        </div>
      </div>
    </section>
  );
}
