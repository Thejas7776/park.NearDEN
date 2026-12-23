"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import BookingModal from "@/components/home/BookingModal";
import ReportListingModal from "@/components/home/ReportListingModal";

const ParkingMap = dynamic(() => import("@/components/home/ParkingMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[280px] items-center justify-center rounded-2xl bg-[#EAE8DE] text-sm text-[#66736C] sm:h-[380px] lg:h-[540px]">
      Loading map...
    </div>
  ),
});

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
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [radius, setRadius] = useState("500");
  const [parkingType, setParkingType] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [maxDailyPrice, setMaxDailyPrice] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [mobileView, setMobileView] = useState<"split" | "map" | "list">("split");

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

      if (parkingType) params.set("parkingType", parkingType);
      if (vehicleType) params.set("vehicleType", vehicleType);
      if (maxDailyPrice && Number(maxDailyPrice) > 0) {
        params.set("maxDailyPrice", maxDailyPrice);
      }

      const response = await fetch(`/api/parking/nearby?${params.toString()}`);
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

  const showMapPanel = mobileView !== "list";
  const showListPanel = mobileView !== "map";

  return (
    <main className="min-h-screen bg-[#F4F2E9] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/dashboard"
              className="mb-3 inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#DCE5DE] bg-[#EAF4ED] px-3.5 py-2 text-xs font-semibold text-[#173F34] transition hover:bg-[#DCEEE2] sm:text-sm"
            >
              <span aria-hidden="true">←</span>
              Back to Dashboard
            </Link>
            <h1 className="text-2xl font-black tracking-tight text-[#17251F] sm:text-3xl">
              Find parking nearby
            </h1>
            <p className="mt-1 text-sm text-[#69756E]">
              Detect your location, adjust your radius, and reserve a spot.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 self-start rounded-xl border border-[#D9DED8] bg-white px-4 py-2 text-xs font-bold text-[#17251F] transition hover:border-[#173F34] sm:self-auto"
          >
            {showFilters ? "Hide Filters" : "Filter Options"}
          </button>
        </div>

        {/* Search controls */}
        <div className="mb-5 rounded-2xl border border-[#E0E4DA] bg-white p-3.5 shadow-sm sm:rounded-3xl sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_220px_auto]">
            <button
              type="button"
              onClick={detectLocation}
              disabled={detecting}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#173F34] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#245B49] disabled:opacity-60"
            >
              {detecting
                ? "Detecting location..."
                : coordinates
                  ? "◎ Refresh my location"
                  : "◎ Use my current location"}
            </button>

            <select
              value={radius}
              onChange={(event) => {
                setRadius(event.target.value);
                setSearched(false);
              }}
              className="min-h-[46px] rounded-xl border border-[#D9DED8] bg-[#F8F9F5] px-4 py-3 text-sm font-medium text-[#17251F] outline-none focus:border-[#173F34]"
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
              className="min-h-[46px] rounded-xl bg-[#D9FF57] px-6 py-3 text-sm font-black text-[#17251F] transition hover:bg-[#C6EE40] disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 lg:col-span-1"
            >
              {loading ? "Searching..." : "Search parking"}
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#ECEEE6] pt-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="fp-parking-type"
                  className="mb-1 block text-xs font-semibold text-[#535D67]"
                >
                  Parking type
                </label>
                <select
                  id="fp-parking-type"
                  value={parkingType}
                  onChange={(e) => setParkingType(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#D9DED8] bg-[#F8F9F5] px-3 py-2 text-sm text-[#17251F] outline-none"
                >
                  <option value="">All types</option>
                  <option value="OPEN">Open Parking</option>
                  <option value="COVERED">Covered Parking</option>
                  <option value="GARAGE">Private Garage</option>
                  <option value="PRIVATE_SLOT">Private Slot</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="fp-vehicle-type"
                  className="mb-1 block text-xs font-semibold text-[#535D67]"
                >
                  Vehicle type
                </label>
                <select
                  id="fp-vehicle-type"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#D9DED8] bg-[#F8F9F5] px-3 py-2 text-sm text-[#17251F] outline-none"
                >
                  <option value="">All vehicles</option>
                  <option value="Two Wheeler">Bike / Two Wheeler</option>
                  <option value="Car">Car</option>
                  <option value="SUV">SUV</option>
                  <option value="Van">Van</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="fp-max-price"
                  className="mb-1 block text-xs font-semibold text-[#535D67]"
                >
                  Max daily price (₹)
                </label>
                <input
                  id="fp-max-price"
                  type="number"
                  min="1"
                  placeholder="Any budget"
                  value={maxDailyPrice}
                  onChange={(e) => setMaxDailyPrice(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#D9DED8] bg-[#F8F9F5] px-3 py-2 text-sm text-[#17251F] outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {locationStatus && (
          <p className="mb-4 text-sm text-[#536B5E]" role="status">
            {locationStatus}
          </p>
        )}

        {error && (
          <p className="mb-4 text-sm font-medium text-red-600" role="alert">
            {error}
          </p>
        )}

        {/* Mobile View Switcher (phones & tablets when searched) */}
        {coordinates && searched && (
          <div className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl border border-[#D9DED8] bg-white p-1 lg:hidden">
            {(
              [
                { id: "split", label: "Both" },
                { id: "map", label: "Map" },
                { id: "list", label: `List (${listings.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileView(tab.id)}
                className={`min-h-[38px] rounded-xl text-xs font-bold transition ${
                  mobileView === tab.id
                    ? "bg-[#173F34] text-[#D9FF57]"
                    : "text-[#536B5E] hover:bg-[#F4F2E9]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Responsive Map + Results layout: Stacked on phones, Split view on laptops/desktops */}
        <div
          className={
            searched
              ? "grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start"
              : "block"
          }
        >
          {/* MAP PANEL */}
          <div
            className={`${
              showMapPanel ? "block" : "hidden lg:block"
            } ${searched ? "lg:sticky lg:top-24" : ""}`}
          >
            {coordinates ? (
              <ParkingMap
                latitude={coordinates.latitude}
                longitude={coordinates.longitude}
                radius={Number(radius)}
                heightClass={
                  searched
                    ? "h-[280px] sm:h-[360px] lg:h-[540px]"
                    : "h-[300px] sm:h-[420px]"
                }
                listings={listings.map((listing) => ({
                  id: listing.id,
                  title: listing.title,
                  distanceMeters: listing.distanceMeters,
                  location: listing.location,
                }))}
              />
            ) : (
              <div className="flex h-[280px] items-center justify-center rounded-2xl border border-[#D9DED8] bg-white px-6 text-center sm:h-[380px] sm:rounded-3xl">
                <div>
                  <p className="text-lg font-bold text-[#173F34]">
                    Your location will appear here
                  </p>
                  <p className="mt-2 text-sm text-[#78847C]">
                    Tap &ldquo;Use my current location&rdquo; to show the map
                    around you.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* RESULTS LIST PANEL */}
          {searched && (
            <section className={showListPanel ? "block" : "hidden lg:block"}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-lg font-black text-[#17251F]">
                  {listings.length === 0
                    ? "No parking spaces found"
                    : `${listings.length} parking space${
                        listings.length === 1 ? "" : "s"
                      } found`}
                </h2>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#173F34]">
                  {Number(radius) >= 1000
                    ? `${Number(radius) / 1000} km`
                    : `${radius} m`}
                </span>
              </div>

              {listings.length === 0 ? (
                <div className="rounded-2xl border border-[#E0E5DE] bg-white p-6 text-center sm:p-8">
                  <p className="text-sm font-medium text-[#69756E]">
                    No approved spaces matched within this radius. Try
                    increasing your distance or clearing filters.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {listings.map((listing) => (
                    <article
                      key={listing.id}
                      className="rounded-2xl border border-[#E0E5DE] bg-white p-4 shadow-sm transition hover:border-[#173F34]/30 sm:p-5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-bold text-[#17251F]">
                          {listing.title}
                        </h3>

                        <span className="shrink-0 rounded-full bg-[#EAF4ED] px-2.5 py-1 text-xs font-bold text-[#173F34]">
                          {listing.distanceMeters} m away
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-[#69756E] sm:text-sm">
                        {[listing.locality, listing.city]
                          .filter(Boolean)
                          .join(", ")}
                        {" · "}
                        {listing.parkingType.replaceAll("_", " ")}
                      </p>

                      {listing.description && (
                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#535D67] sm:text-sm">
                          {listing.description}
                        </p>
                      )}

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {listing.vehicleTypes.map((vehicle) => (
                          <span
                            key={vehicle}
                            className="rounded-full bg-[#F2F3F4] px-2.5 py-0.5 text-[11px] font-medium text-[#535D67]"
                          >
                            {vehicle}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 flex flex-col gap-3 border-t border-[#ECEEE8] pt-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex gap-4 text-sm font-bold text-[#173F34]">
                          {listing.hourlyPrice !== null && (
                            <span>₹{listing.hourlyPrice}/hour</span>
                          )}

                          {listing.dailyPrice !== null && (
                            <span>₹{listing.dailyPrice}/day</span>
                          )}
                        </div>

                        <div className="grid grid-cols-[auto_1fr] gap-2 sm:flex sm:items-center">
                          <button
                            type="button"
                            onClick={() => setReportingListing(listing)}
                            className="min-h-[40px] rounded-xl border border-[#D9DED8] px-3.5 py-2 text-xs font-semibold text-[#69756E] transition hover:border-rose-300 hover:text-rose-700"
                          >
                            Report
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedListing(listing)}
                            className="min-h-[40px] rounded-xl bg-[#173F34] px-4 py-2 text-xs font-bold text-[#D9FF57] transition hover:bg-[#245B49]"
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
