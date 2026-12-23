"use client";

import Link from "next/link";
import { useState } from "react";
import { REPORT_REASONS } from "@/lib/validations/moderation";

type ReportListingModalProps = {
  listing: {
    id: string;
    title: string;
    locality: string | null;
    city: string;
  };
  onClose: () => void;
};

export default function ReportListingModal({
  listing,
  onClose,
}: ReportListingModalProps) {
  const [reason, setReason] = useState<string>(REPORT_REASONS[0].value);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [needsAuth, setNeedsAuth] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setNeedsAuth(false);

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          reason,
          description: description.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        setNeedsAuth(true);
        setError(data.message || "Please log in to report a listing.");
        return;
      }

      if (!response.ok) {
        setError(data.message || "Unable to submit report.");
        return;
      }

      setSuccessMessage(
        data.message || "Report submitted to our moderation team."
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
      aria-labelledby="report-modal-title"
    >
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-[#E1E2D9] bg-white p-5 pb-7 shadow-2xl sm:rounded-3xl sm:p-7">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#DCE0E4] sm:hidden" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose-700">
              Report Listing Issue
            </p>
            <h3
              id="report-modal-title"
              className="mt-1 text-lg font-black text-[#111713]"
            >
              {listing.title}
            </h3>
            <p className="mt-0.5 text-xs text-[#747D87]">
              {listing.locality ?? "Nearby area"}, {listing.city}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close report dialog"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE0E4] text-sm font-bold text-[#535D67] hover:bg-[#F4F2E9]"
          >
            ✕
          </button>
        </div>

        {successMessage ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-[#C6E8D1] bg-[#EDF9F0] p-4 text-sm font-medium text-[#17633A]">
              ✓ {successMessage}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-[#10251D] px-5 py-3 text-sm font-bold text-[#D9FF57]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="report-reason"
                className="mb-1.5 block text-xs font-semibold text-[#303A46]"
              >
                What is the issue?
              </label>
              <select
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-xl border border-[#DCE0E4] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#263CEB]"
              >
                {REPORT_REASONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="report-details"
                className="mb-1.5 block text-xs font-semibold text-[#303A46]"
              >
                Additional details (optional)
              </label>
              <textarea
                id="report-details"
                rows={3}
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share anything that helps our review team..."
                className="w-full rounded-xl border border-[#DCE0E4] px-3 py-2.5 text-sm outline-none focus:border-[#263CEB]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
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

            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-xl bg-rose-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-800 disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Submit Report"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#DCE0E4] px-4 py-3 text-sm font-semibold text-[#535D67] hover:bg-[#F4F2E9]"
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
