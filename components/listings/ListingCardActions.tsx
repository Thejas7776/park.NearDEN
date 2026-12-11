"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ListingCardActions({
  listingId,
  status,
  pendingBookingsCount,
}: {
  listingId: string;
  status: string;
  pendingBookingsCount: number;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const canToggle = status === "APPROVED" || status === "PAUSED";
  const nextStatus = status === "APPROVED" ? "PAUSED" : "APPROVED";

  async function handleToggle() {
    setBusy(true);
    setError("");

    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Unable to update listing.");
        return;
      }

      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    setError("");

    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "DELETE",
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Unable to delete listing.");
        return;
      }

      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 border-t border-black/10 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {canToggle && (
            <button
              type="button"
              disabled={busy}
              onClick={handleToggle}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition disabled:opacity-50 ${
                status === "APPROVED"
                  ? "border border-black/15 bg-[#F4F2E9] text-[#111713] hover:bg-[#E7E4D8]"
                  : "bg-[#17633A] text-white hover:bg-[#114A2B]"
              }`}
            >
              {busy
                ? "Updating..."
                : status === "APPROVED"
                  ? "Pause listing"
                  : "Resume listing"}
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={handleDelete}
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            Remove
          </button>
        </div>

        {pendingBookingsCount > 0 && (
          <span className="rounded-full bg-[#FFF1D6] px-3 py-1 text-[11px] font-bold text-[#95600B]">
            {pendingBookingsCount} pending request
            {pendingBookingsCount === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
