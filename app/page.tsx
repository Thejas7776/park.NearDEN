
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/home/Hero";
import ParkingSearch from "@/components/home/ParkingSearch";

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        {/* <ParkingSearch /> */}
      </main>

      <Footer />
    </>
  );
}
