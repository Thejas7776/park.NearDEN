
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ParkingSearch from "@/components/home/ParkingSearch";

export default function FindParkingPage() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#F4F2E9]">
        <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#263CEB]">
              PARKNEAR DISCOVERY
            </p>

            <h1 className="mt-3 text-4xl font-black tracking-tight text-[#111713] sm:text-6xl">
              Find parking.
              <br />
              Skip the search.
            </h1>

            <p className="mt-5 text-base leading-7 text-gray-600">
              Discover available residential parking spaces around your
              current location. Choose your search radius and explore
              nearby spaces on the map.
            </p>
          </div>

          <ParkingSearch />
        </section>
      </main>

      <Footer />
    </>
  );
}
