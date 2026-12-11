"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import BookingModal from "@/components/home/BookingModal";
import ReportListingModal from "@/components/home/ReportListingModal";


const ParkingMap = dynamic(
  () => import("@/components/home/ParkingMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] items-center justify-center bg-[#F4F2E9] text-sm text-[#66736C]">
        Loading map...
      </div>
    ),
  }
);

type Coordinates = {
  latitude: number;
  longitude: number;
};

type ParkingListing = {
  id: string;
  title: string;
  description: string | null;
  parkingType: string;
  vehicleTypes: string[];
  hourlyPrice: number | null;
  dailyPrice: number | null;
  distanceMeters: number;
  locality: string | null;
  city: string;
  location: Coordinates | null;
  images: {
    imageUrl: string;
    displayOrder: number;
  }[];
};

export default function FindParking() {
  const [coordinates, setCoordinates] =
    useState<Coordinates | null>(null);

  const [radius, setRadius] = useState("500");
  const [listings, setListings] = useState<ParkingListing[]>([]);
  const [locationStatus, setLocationStatus] = useState("");
  const [error, setError] = useState("");
  const [detecting, setDetecting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedListing, setSelectedListing] = useState<ParkingListing | null>(
    null
  );
  const [reportingListing, setReportingListing] =
    useState<ParkingListing | null>(null);

  function detectLocation() {
    if (!navigator.geolocation) {
      setLocationStatus("Location is not supported by your browser.");
      return;
    }

    setDetecting(true);
    setError("");
    setLocationStatus("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const currentLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        setCoordinates(currentLocation);
        setListings([]);
        setSearched(false);
        setDetecting(false);
        setLocationStatus("Location detected.");
      },
      (locationError) => {
        if (locationError.code === 1) {
          setLocationStatus("Please allow location access in your browser.");
        } else if (locationError.code === 2) {
          setLocationStatus("Unable to detect your location. Try again.");
        } else {
          setLocationStatus("Location request timed out. Try again.");
        }

        setDetecting(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }

  async function searchParking() {
    if (!coordinates) {
      setError("Detect your location first.");
      return;
    }

    setLoading(true);
    setError("");
    setListings([]);
    setSearched(false);

    try {
      const params = new URLSearchParams({
        latitude: String(coordinates.latitude),
        longitude: String(coordinates.longitude),
        radius,
      });

      const response = await fetch(
        `/api/parking/nearby?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to find parking.");
      }

      setListings(data.listings);
      setSearched(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F2E9] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
            <Link
  href="/dashboard"
  className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#173F34] transition hover:text-[#D9A77F] bg-[#74D3A8] px-4 py-2.5 rounded-xl border border-[#DCE5DE] hover:bg-[#EFF8F3] justify-center "
>
  <span aria-hidden="true">←</span>
  Back to Dashboard
</Link>
          <h1 className="text-2xl font-bold text-[#17251F] sm:text-3xl">
            Find parking
          </h1>
          <p className="mt-1 text-sm text-[#69756E]">
            Find available parking spaces near your location.
          </p>
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={detectLocation}
            disabled={detecting}
            className="rounded-xl bg-[#173F34] px-5 py-3 text-sm font-semibold text-white hover:bg-[#245B49] disabled:opacity-60"
          >
            {detecting ? "Detecting location..." : "◎ Use my current location"}
          </button>

          <select
            value={radius}
            onChange={(event) => {
              setRadius(event.target.value);
              setSearched(false);
            }}
            className="rounded-xl border border-[#D9DED8] bg-white px-4 py-3 text-sm text-[#17251F] outline-none"
            aria-label="Search radius"
          >
            <option value="200">Within 200 metres</option>
            <option value="500">Within 500 metres</option>
            <option value="1000">Within 1 kilometre</option>
            <option value="2000">Within 2 kilometres</option>
          </select>

          <button
            type="button"
            onClick={searchParking}
            disabled={!coordinates || loading}
            className="rounded-xl bg-[#D9A77F] px-6 py-3 text-sm font-bold text-[#17251F] hover:bg-[#C99064] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Searching..." : "Search parking"}
          </button>
        </div>

        {locationStatus && (
          <p className="mb-4 text-sm text-[#536B5E]" role="status">
            {locationStatus}
          </p>
        )}

        {error && (
          <p className="mb-4 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        {coordinates ? (
          <ParkingMap
            latitude={coordinates.latitude}
            longitude={coordinates.longitude}
            radius={Number(radius)}
            listings={listings.map((listing) => ({
              id: listing.id,
              title: listing.title,
              distanceMeters: listing.distanceMeters,
              location: listing.location,
            }))}
          />
        ) : (
          <div className="flex h-[420px] items-center justify-center rounded-2xl border border-[#D9DED8] bg-white px-6 text-center">
            <div>
              <p className="text-lg font-semibold text-[#173F34]">
                Your location will appear here
              </p>
              <p className="mt-2 text-sm text-[#78847C]">
                Tap Use my current location to show the map around you.
              </p>
            </div>
          </div>
        )}

        {searched && (
          <section className="mt-7">
            <h2 className="text-lg font-bold text-[#17251F]">
              {listings.length === 0
                ? "No parking spaces found"
                : `${listings.length} parking spaces found`}
            </h2>

            {listings.length === 0 ? (
              <p className="mt-2 text-sm text-[#69756E]">
                Try increasing your search radius.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#E4E8E2] rounded-xl border border-[#E0E5DE] bg-white px-4">
                {listings.map((listing) => (
                  <article key={listing.id} className="py-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-semibold text-[#17251F]">
                        {listing.title}
                      </h3>

                      <span className="text-sm text-[#536B5E]">
                        {listing.distanceMeters} m away
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-[#69756E]">
                      {[listing.locality, listing.city]
                        .filter(Boolean)
                        .join(", ")}
                    </p>

                    <p className="mt-2 text-xs text-[#69756E]">
                      {listing.vehicleTypes.join(" · ")}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex gap-4 text-sm font-semibold text-[#173F34]">
                        {listing.hourlyPrice !== null && (
                          <span>₹{listing.hourlyPrice}/hour</span>
                        )}

                        {listing.dailyPrice !== null && (
                          <span>₹{listing.dailyPrice}/day</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReportingListing(listing)}
                          className="rounded-xl border border-[#D9DED8] px-3 py-2 text-xs font-semibold text-[#69756E] transition hover:border-rose-300 hover:text-rose-700"
                        >
                          Report
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedListing(listing)}
                          className="rounded-xl bg-[#173F34] px-4 py-2 text-xs font-bold text-[#D9FF57] transition hover:bg-[#245B49]"
                        >
                          Request Booking →
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {selectedListing && (
        <BookingModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
        />
      )}

      {reportingListing && (
        <ReportListingModal
          listing={reportingListing}
          onClose={() => setReportingListing(null)}
        />
      )}
    </main>
  );
}