"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { calculateBookingPrice } from "@/lib/parking-utils";

function getInitialBookingWindow() {
  const start = new Date(Date.now() + 30 * 60 * 1000);
  start.setMinutes(Math.ceil(start.getMinutes() / 15) * 15, 0, 0);
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  return {
    start: toLocalDateTimeInput(start),
    end: toLocalDateTimeInput(end),
  };
}

export type BookableListing = {
  id: string;
  title: string;
  parkingType: string;
  hourlyPrice: number | null;
  dailyPrice: number | null;
  distanceMeters: number;
  locality: string | null;
  city: string;
};

type BookingModalProps = {
  listing: BookableListing;
  onClose: () => void;
};

function toLocalDateTimeInput(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function BookingModal({ listing, onClose }: BookingModalProps) {
  const [startTime, setStartTime] = useState(
    () => getInitialBookingWindow().start
  );
  const [endTime, setEndTime] = useState(
    () => getInitialBookingWindow().end
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [needsAuth, setNeedsAuth] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const priceEstimate = useMemo(() => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return null;
    }
    return calculateBookingPrice(
      start,
      end,
      listing.hourlyPrice,
      listing.dailyPrice
    );
  }, [startTime, endTime, listing.hourlyPrice, listing.dailyPrice]);

  function applyDurationHours(hours: number) {
    const start = new Date(startTime);
    const base = Number.isNaN(start.getTime()) ? new Date() : start;
    const end = new Date(base.getTime() + hours * 60 * 60 * 1000);
    setEndTime(toLocalDateTimeInput(end));
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setNeedsAuth(false);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          startTime: new Date(startTime).toISOString(),
          endTime: new Date(endTime).toISOString(),
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        setNeedsAuth(true);
        setError(data.message || "Please log in to request a booking.");
        return;
      }

      if (!response.ok) {
        setError(data.message || "Unable to submit booking request.");
        return;
      }

      setSuccessMessage(
        data.message || "Booking request sent to the homeowner."
      );
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-end justify-center bg-[#061B17]/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#E1E2D9] bg-white p-5 pb-7 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#DCE0E4] sm:hidden" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#263CEB]">
              Request Parking
            </p>
            <h3
              id="booking-modal-title"
              className="mt-1 text-xl font-black text-[#111713]"
            >
              {listing.title}
            </h3>
            <p className="mt-1 text-xs text-[#747D87]">
              {listing.locality ?? "Nearby area"}, {listing.city} ·{" "}
              {listing.distanceMeters} m away
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE0E4] text-sm font-bold text-[#535D67] hover:bg-[#F4F2E9]"
          >
            ✕
          </button>
        </div>

        {successMessage ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-[#C6E8D1] bg-[#EDF9F0] p-5">
              <p className="text-sm font-bold text-[#17633A]">
                ✓ {successMessage}
              </p>
              <p className="mt-2 text-xs leading-5 text-[#3B6B4D]">
                The exact parking address and homeowner phone number will unlock
                in your Bookings page as soon as the homeowner confirms.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard/bookings"
                className="flex-1 rounded-xl bg-[#10251D] px-5 py-3 text-center text-sm font-bold text-[#D9FF57] hover:bg-[#193A2D]"
              >
                View My Bookings →
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#DCE0E4] px-5 py-3 text-sm font-semibold text-[#111713] hover:bg-[#F4F2E9]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <p className="mb-2 text-xs font-semibold text-[#535D67]">
                Quick duration
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "2 hours", hours: 2 },
                  { label: "4 hours", hours: 4 },
                  { label: "1 day", hours: 24 },
                  { label: "2 days", hours: 48 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyDurationHours(preset.hours)}
                    className="rounded-full border border-[#DCE0E4] bg-[#F8F9F5] px-3.5 py-1.5 text-xs font-semibold text-[#111713] transition hover:border-[#263CEB] hover:bg-[#E9EDFF] hover:text-[#263CEB]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-start"
                  className="mb-1.5 block text-xs font-semibold text-[#303A46]"
                >
                  Check-in
                </label>
                <input
                  id="booking-start"
                  type="datetime-local"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#DCE0E4] px-3 py-2.5 text-sm outline-none focus:border-[#263CEB]"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-end"
                  className="mb-1.5 block text-xs font-semibold text-[#303A46]"
                >
                  Check-out
                </label>
                <input
                  id="booking-end"
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#DCE0E4] px-3 py-2.5 text-sm outline-none focus:border-[#263CEB]"
                />
              </div>
            </div>

            {priceEstimate ? (
              <div className="flex items-center justify-between rounded-2xl bg-[#F4F2E9] px-4 py-3.5">
                <div>
                  <p className="text-xs font-semibold text-[#535D67]">
                    Estimated total ({priceEstimate.durationHours} hr
                    {priceEstimate.durationHours === 1 ? "" : "s"})
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#747D87]">
                    Billed at{" "}
                    {priceEstimate.rateMode === "hourly"
                      ? `₹${listing.hourlyPrice}/hour`
                      : `₹${listing.dailyPrice}/day (${priceEstimate.billedDays} day${
                          priceEstimate.billedDays === 1 ? "" : "s"
                        })`}
                  </p>
                </div>
                <p className="text-2xl font-black text-[#111713]">
                  ₹{priceEstimate.totalPrice.toLocaleString("en-IN")}
                </p>
              </div>
            ) : (
              <p className="text-xs text-amber-700">
                Choose a check-out time after check-in to see the price.
              </p>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700"
              >
                <p className="font-semibold">{error}</p>
                {needsAuth && (
                  <div className="mt-2 flex gap-3">
                    <Link
                      href="/login"
                      className="font-bold text-[#263CEB] underline"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/register"
                      className="font-bold text-[#10251D] underline"
                    >
                      Create account
                    </Link>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={loading || !priceEstimate}
                className="flex-1 rounded-xl bg-[#263CEB] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#1D30C7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Sending request..." : "Send Booking Request"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#DCE0E4] px-4 py-3.5 text-sm font-semibold text-[#535D67] hover:bg-[#F4F2E9]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
