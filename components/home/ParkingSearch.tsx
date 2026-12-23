
'use client';

import { useState } from 'react';
import dynamic from "next/dynamic";
import BookingModal from "@/components/home/BookingModal";
import ReportListingModal from "@/components/home/ReportListingModal";

const ParkingMap = dynamic(
  () => import("@/components/home/ParkingMap"),
  { ssr: false }
);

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
  images: {
    imageUrl: string;
    displayOrder: number;
  }[];
  location: {
  latitude: number;
  longitude: number;
} | null;
};

export default function ParkingSearch() {
  const [coordinates, setCoordinates] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const [radius, setRadius] = useState('200');
  const [parkingTypeFilter, setParkingTypeFilter] = useState('');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('');
  const [maxDailyPrice, setMaxDailyPrice] = useState('');
  const [selectedListing, setSelectedListing] = useState<ParkingListing | null>(
    null
  );
  const [reportingListing, setReportingListing] =
    useState<ParkingListing | null>(null);
  const [locationStatus, setLocationStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [listings, setListings] = useState<ParkingListing[]>([]);
  const [searched, setSearched] = useState(false);

  function detectLocation() {
    if (!navigator.geolocation) {
      setLocationStatus('Location services are not supported.');
      return;
    }

    setLocationStatus('Detecting your location...');
    setError('');
    setCoordinates(null);
    setSearched(false);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

        setLocationStatus('Your location was detected successfully.');
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setLocationStatus('Please allow location permission.');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationStatus('Your location is unavailable.');
        } else {
          setLocationStatus('Location request timed out. Try again.');
        }

        setCoordinates(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }

  async function handleSearch() {
    if (!coordinates) {
      setError('Please detect your current location first.');
      return;
    }

    setLoading(true);
    setError('');
    setSearched(false);
    setListings([]);

    try {
      const params = new URLSearchParams({
        latitude: String(coordinates.latitude),
        longitude: String(coordinates.longitude),
        radius,
      });

      if (parkingTypeFilter) {
        params.set('parkingType', parkingTypeFilter);
      }
      if (vehicleTypeFilter) {
        params.set('vehicleType', vehicleTypeFilter);
      }
      if (maxDailyPrice && Number(maxDailyPrice) > 0) {
        params.set('maxDailyPrice', maxDailyPrice);
      }

      const response = await fetch(
        `/api/parking/nearby?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to find parking.');
      }

      setListings(data.listings);
      setSearched(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  const formattedRadius =
    Number(radius) >= 1000
      ? `${Number(radius) / 1000} km`
      : `${radius} metres`;

  return (
    <section
      id="find-parking"
      className="bg-[#F4F2E9] px-5 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#263CEB]">
            Discover nearby spaces
          </span>

          <h2 className="mt-3 text-3xl font-bold text-[#111713] sm:text-4xl">
            Find parking near you
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#747D87]">
            Discover residential parking spaces around your current location.
          </p>
        </div>

        <div className="mt-9 rounded-3xl border border-[#E1E2D9] bg-white p-5 shadow-sm sm:p-8">
          <div>
            <label className="mb-3 block text-sm font-semibold text-[#111713]">
              Your location
            </label>

            <button
              type="button"
              onClick={detectLocation}
              className="flex w-full items-center justify-center gap-3 rounded-2xl border border-[#DCE0E4] bg-[#F8F9F5] px-4 py-4 text-sm font-semibold text-[#111713] transition hover:border-[#263CEB] hover:bg-[#F1F2FF]"
            >
              <span className="text-xl">◎</span>
              {coordinates ? 'Refresh my location' : 'Detect my current location'}
            </button>

            {coordinates && (
              <p className="mt-2 text-xs text-[#287653]">
                Location detected successfully
              </p>
            )}

            {locationStatus && (
              <p className="mt-2 text-sm text-[#747D87]" role="status">
                {locationStatus}
              </p>
            )}
          </div>

          <div className="mt-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <label
                htmlFor="radius"
                className="text-sm font-semibold text-[#111713]"
              >
                How far should we search?
              </label>

              <span className="rounded-full bg-[#E9EDFF] px-4 py-2 text-sm font-bold text-[#263CEB]">
                {formattedRadius}
              </span>
            </div>

            <input
              id="radius"
              type="range"
              min="10"
              max="2000"
              step="10"
              value={radius}
              onChange={(event) => {
                setRadius(event.target.value);
                setSearched(false);
              }}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#E4E6ED] accent-[#263CEB]"
            />

            <div className="mt-3 flex justify-between text-xs text-[#747D87]">
              <span>10 metres</span>
              <span>500 m</span>
              <span>1 km</span>
              <span>2 km</span>
            </div>

            <p className="mt-3 text-xs leading-5 text-[#89919A]">
              Choose any distance. We will search for parking spaces within this radius of your detected location.
            </p>
          </div>

          <div className="mt-6 grid gap-3 border-t border-[#ECEEE6] pt-6 sm:grid-cols-3">
            <div>
              <label
                htmlFor="filter-parking-type"
                className="mb-1.5 block text-xs font-semibold text-[#535D67]"
              >
                Parking type
              </label>
              <select
                id="filter-parking-type"
                value={parkingTypeFilter}
                onChange={(event) => setParkingTypeFilter(event.target.value)}
                className="w-full rounded-xl border border-[#DCE0E4] bg-[#F8F9F5] px-3 py-2.5 text-sm text-[#111713] outline-none focus:border-[#263CEB]"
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
                htmlFor="filter-vehicle-type"
                className="mb-1.5 block text-xs font-semibold text-[#535D67]"
              >
                Vehicle type
              </label>
              <select
                id="filter-vehicle-type"
                value={vehicleTypeFilter}
                onChange={(event) => setVehicleTypeFilter(event.target.value)}
                className="w-full rounded-xl border border-[#DCE0E4] bg-[#F8F9F5] px-3 py-2.5 text-sm text-[#111713] outline-none focus:border-[#263CEB]"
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
                htmlFor="filter-max-price"
                className="mb-1.5 block text-xs font-semibold text-[#535D67]"
              >
                Max daily price (₹)
              </label>
              <input
                id="filter-max-price"
                type="number"
                min="1"
                placeholder="Any budget"
                value={maxDailyPrice}
                onChange={(event) => setMaxDailyPrice(event.target.value)}
                className="w-full rounded-xl border border-[#DCE0E4] bg-[#F8F9F5] px-3 py-2.5 text-sm text-[#111713] outline-none focus:border-[#263CEB]"
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleSearch}
            disabled={loading}
            className="mt-7 w-full rounded-2xl bg-[#263CEB] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#1D30C7] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Searching nearby parking...' : 'Find Nearby Parking'}
          </button>

          <p className="mt-4 text-center text-xs text-[#89919A]">
            Your exact location is not displayed publicly.
          </p>
        </div>

        {searched && (
          <div className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl font-bold text-[#111713]">
                Nearby parking spaces
              </h3>

              <span className="text-sm font-semibold text-[#263CEB]">
                Within {formattedRadius}
              </span>
            </div>
            {coordinates && (
  <div className="mt-6">
    <ParkingMap
      latitude={coordinates.latitude}
      longitude={coordinates.longitude}
      radius={Number(radius)}
      listings={listings}
    />
  </div>
)}

            {listings.length === 0 ? (
              <div className="mt-5 rounded-3xl border border-[#E1E2D9] bg-white p-8 text-center">
                <div className="text-3xl">⌖</div>

                <h4 className="mt-3 font-bold text-[#111713]">
                  No parking spaces found nearby
                </h4>

                <p className="mt-2 text-sm text-[#747D87]">
                  Try increasing your search radius to discover more parking spaces.
                </p>
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm text-[#747D87]">
                  {listings.length} parking space{listings.length === 1 ? '' : 's'} found
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {listings.map((listing) => (
                    <article
                      key={listing.id}
                      className="rounded-2xl border border-[#E1E2D9] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-bold text-[#111713]">
                          {listing.title}
                        </h4>

                        <span className="shrink-0 rounded-full bg-[#E9EDFF] px-3 py-1 text-xs font-semibold text-[#263CEB]">
                          {listing.distanceMeters} m away
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-[#747D87]">
                        {listing.locality ?? 'Nearby area'}, {listing.city}
                      </p>

                      {listing.description && (
                        <p className="mt-3 text-sm text-[#535D67]">
                          {listing.description}
                        </p>
                      )}

                      <p className="mt-3 text-xs text-[#747D87]">
                        {listing.parkingType.replaceAll('_', ' ')}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {listing.vehicleTypes.map((vehicle) => (
                          <span
                            key={vehicle}
                            className="rounded-full bg-[#F2F3F4] px-3 py-1 text-xs text-[#535D67]"
                          >
                            {vehicle}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 flex flex-col gap-3 border-t border-[#E8EAEC] pt-4 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                        <div className="flex gap-4">
                          {listing.hourlyPrice !== null && (
                            <span className="font-semibold text-[#111713]">
                              ₹{listing.hourlyPrice}/hour
                            </span>
                          )}

                          {listing.dailyPrice !== null && (
                            <span className="font-semibold text-[#111713]">
                              ₹{listing.dailyPrice}/day
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-[auto_1fr] gap-2 sm:flex sm:items-center">
                          <button
                            type="button"
                            onClick={() => setReportingListing(listing)}
                            className="min-h-[40px] rounded-xl border border-[#DCE0E4] px-3.5 py-2 text-xs font-semibold text-[#68717D] transition hover:border-rose-300 hover:text-rose-700"
                          >
                            Report
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedListing(listing)}
                            className="min-h-[40px] rounded-xl bg-[#10251D] px-4 py-2 text-xs font-bold text-[#D9FF57] transition hover:bg-[#1B3C2F]"
                          >
                            Request Booking →
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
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
    </section>
  );
}
