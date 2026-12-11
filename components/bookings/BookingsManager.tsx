"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export type BookingHistoryItem = {
  id: string;
  previousStatus: string | null;
  newStatus: string;
  createdAt: string;
};

export type DriverBookingItem = {
  id: string;
  status: string;
  startTime: string;
  endTime: string;
  priceSnapshot: number;
  createdAt: string;
  listing: {
    id: string;
    title: string;
    parkingType: string;
    city: string;
    locality: string | null;
    exactAddress: string | null;
    homeownerName: string;
    homeownerPhone: string | null;
  };
  statusHistory: BookingHistoryItem[];
};

export type IncomingBookingItem = {
  id: string;
  status: string;
  startTime: string;
  endTime: string;
  priceSnapshot: number;
  createdAt: string;
  listing: {
    id: string;
    title: string;
    parkingType: string;
    city: string;
    locality: string | null;
  };
  driver: {
    fullName: string;
    phone: string | null;
    email: string | null;
  };
  statusHistory: BookingHistoryItem[];
};

const statusBadgeStyles: Record<string, string> = {
  PENDING: "bg-[#FFF1D6] text-[#95600B]",
  CONFIRMED: "bg-[#DDF5E5] text-[#17633A]",
  REJECTED: "bg-[#FFE4E0] text-[#A83225]",
  CANCELLED: "bg-[#ECEFEA] text-[#59645C]",
  COMPLETED: "bg-[#E7EDFF] text-[#263CEB]",
};

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function BookingsManager({
  initialIncoming,
  initialDriverBookings,
}: {
  initialIncoming: IncomingBookingItem[];
  initialDriverBookings: DriverBookingItem[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"incoming" | "driver">(
    initialIncoming.length > 0 ? "incoming" : "driver"
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function updateBookingStatus(
    bookingId: string,
    status: "CONFIRMED" | "REJECTED" | "CANCELLED" | "COMPLETED"
  ) {
    setBusyId(bookingId);
    setFeedback(null);

    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFeedback({
          type: "error",
          text: data.message || "Unable to update booking.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: data.message || "Booking updated.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Unable to connect. Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  const pendingIncomingCount = initialIncoming.filter(
    (b) => b.status === "PENDING"
  ).length;

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setActiveTab("incoming")}
          className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
            activeTab === "incoming"
              ? "bg-[#10251D] text-[#D9FF57]"
              : "border border-black/10 bg-white text-[#17251D] hover:bg-[#EEF1E9]"
          }`}
        >
          Incoming Requests ({initialIncoming.length})
          {pendingIncomingCount > 0 && (
            <span className="ml-2 rounded-full bg-[#D9FF57] px-2 py-0.5 text-[11px] font-black text-[#10251D]">
              {pendingIncomingCount} pending
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("driver")}
          className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
            activeTab === "driver"
              ? "bg-[#10251D] text-[#D9FF57]"
              : "border border-black/10 bg-white text-[#17251D] hover:bg-[#EEF1E9]"
          }`}
        >
          My Trips ({initialDriverBookings.length})
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-5 rounded-2xl border p-4 text-sm font-medium ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-[#C6E8D1] bg-[#EDF9F0] text-[#17633A]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {activeTab === "incoming" ? (
        initialIncoming.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-black/15 bg-white px-6 py-14 text-center">
            <p className="text-4xl">📥</p>
            <h2 className="mt-4 text-xl font-black text-[#17251D]">
              No incoming booking requests yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#78847B]">
              Once drivers request one of your approved spaces, their booking
              requests will appear here for you to approve or decline.
            </p>
            <Link
              href="/dashboard/listings"
              className="mt-6 inline-flex rounded-xl bg-[#10251D] px-5 py-3 text-sm font-bold text-[#D9FF57]"
            >
              Manage My Spaces →
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {initialIncoming.map((booking) => (
              <article
                key={booking.id}
                className="rounded-3xl border border-[#E3E8DF] bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#78847B]">
                      {booking.listing.locality ?? "Nearby"}, {booking.listing.city}
                    </p>
                    <h3 className="mt-1 text-lg font-black text-[#17251D]">
                      {booking.listing.title}
                    </h3>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider ${
                      statusBadgeStyles[booking.status] ??
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="mt-4 rounded-2xl bg-[#F5F7F1] p-4 text-xs text-[#35483A]">
                  <p>
                    <span className="font-bold">Driver:</span>{" "}
                    {booking.driver.fullName}
                  </p>
                  {booking.driver.phone && (
                    <p className="mt-1">
                      <span className="font-bold">Phone:</span>{" "}
                      {booking.driver.phone}
                    </p>
                  )}
                  <p className="mt-2">
                    <span className="font-bold">Check-in:</span>{" "}
                    {formatDateTime(booking.startTime)}
                  </p>
                  <p className="mt-1">
                    <span className="font-bold">Check-out:</span>{" "}
                    {formatDateTime(booking.endTime)}
                  </p>
                  <p className="mt-2 text-sm font-black text-[#17633A]">
                    Total: ₹{booking.priceSnapshot.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {booking.status === "PENDING" && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() =>
                          updateBookingStatus(booking.id, "CONFIRMED")
                        }
                        className="rounded-xl bg-[#17633A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#114A2B] disabled:opacity-50"
                      >
                        {busyId === booking.id ? "Updating..." : "Confirm"}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() =>
                          updateBookingStatus(booking.id, "REJECTED")
                        }
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {booking.status === "CONFIRMED" && (
                    <button
                      type="button"
                      disabled={busyId === booking.id}
                      onClick={() =>
                        updateBookingStatus(booking.id, "COMPLETED")
                      }
                      className="rounded-xl bg-[#263CEB] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1D30C7] disabled:opacity-50"
                    >
                      {busyId === booking.id
                        ? "Updating..."
                        : "Mark Completed"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )
      ) : initialDriverBookings.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-black/15 bg-white px-6 py-14 text-center">
          <p className="text-4xl">🚘</p>
          <h2 className="mt-4 text-xl font-black text-[#17251D]">
            You have not requested any parking yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#78847B]">
            Search nearby parking spaces and send a booking request to reserve a
            spot in seconds.
          </p>
          <Link
            href="/find-parking"
            className="mt-6 inline-flex rounded-xl bg-[#263CEB] px-5 py-3 text-sm font-bold text-white"
          >
            Find Parking Nearby →
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {initialDriverBookings.map((booking) => (
            <article
              key={booking.id}
              className="rounded-3xl border border-[#E3E8DF] bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#78847B]">
                    {booking.listing.locality ?? "Nearby"}, {booking.listing.city}
                  </p>
                  <h3 className="mt-1 text-lg font-black text-[#17251D]">
                    {booking.listing.title}
                  </h3>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider ${
                    statusBadgeStyles[booking.status] ??
                    "bg-gray-100 text-gray-700"
                  }`}
                >
                  {booking.status}
                </span>
              </div>

              <div className="mt-4 rounded-2xl bg-[#F5F7F1] p-4 text-xs text-[#35483A]">
                <p>
                  <span className="font-bold">Host:</span>{" "}
                  {booking.listing.homeownerName}
                </p>
                <p className="mt-1">
                  <span className="font-bold">Check-in:</span>{" "}
                  {formatDateTime(booking.startTime)}
                </p>
                <p className="mt-1">
                  <span className="font-bold">Check-out:</span>{" "}
                  {formatDateTime(booking.endTime)}
                </p>
                <p className="mt-2 text-sm font-black text-[#17251D]">
                  Total: ₹{booking.priceSnapshot.toLocaleString("en-IN")}
                </p>
              </div>

              {booking.listing.exactAddress ? (
                <div className="mt-4 rounded-2xl border border-[#C6E8D1] bg-[#EDF9F0] p-4 text-xs text-[#17633A]">
                  <p className="font-bold uppercase tracking-wider">
                    Confirmed Access Details
                  </p>
                  <p className="mt-1.5 font-medium">
                    Address: {booking.listing.exactAddress}
                  </p>
                  {booking.listing.homeownerPhone && (
                    <p className="mt-1 font-medium">
                      Host phone: {booking.listing.homeownerPhone}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-4 text-xs text-[#78847B]">
                  Exact address unlocks once the homeowner confirms your request.
                </p>
              )}

              {(booking.status === "PENDING" ||
                booking.status === "CONFIRMED") && (
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={busyId === booking.id}
                    onClick={() =>
                      updateBookingStatus(booking.id, "CANCELLED")
                    }
                    className="rounded-xl border border-black/15 px-4 py-2 text-xs font-bold text-[#535D67] hover:bg-[#F4F2E9] disabled:opacity-50"
                  >
                    {busyId === booking.id ? "Cancelling..." : "Cancel Booking"}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
