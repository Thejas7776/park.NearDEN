"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type AdminListingItem = {
  id: string;
  title: string;
  status: string;
  parkingType: string;
  exactAddress: string;
  dailyPrice: number | null;
  hourlyPrice: number | null;
  city: string;
  locality: string | null;
  homeownerName: string;
  homeownerEmail: string;
  createdAt: string;
};

export type AdminReportItem = {
  id: string;
  reason: string;
  description: string | null;
  status: string;
  createdAt: string;
  reporterName: string;
  reporterEmail: string;
  listing: {
    id: string;
    title: string;
    status: string;
    city: string;
    locality: string | null;
  };
};

const listingStatusStyles: Record<string, string> = {
  PENDING: "bg-[#FFF1D6] text-[#95600B]",
  APPROVED: "bg-[#DDF5E5] text-[#17633A]",
  REJECTED: "bg-[#FFE4E0] text-[#A83225]",
  PAUSED: "bg-[#ECEFEA] text-[#59645C]",
  DRAFT: "bg-[#E7EDFF] text-[#3B54A2]",
};

const reportStatusStyles: Record<string, string> = {
  PENDING: "bg-[#FFF1D6] text-[#95600B]",
  RESOLVED: "bg-[#DDF5E5] text-[#17633A]",
  DISMISSED: "bg-[#ECEFEA] text-[#59645C]",
};

export default function AdminModerationConsole({
  listings,
  reports,
}: {
  listings: AdminListingItem[];
  reports: AdminReportItem[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"listings" | "reports">("listings");
  const [listingFilter, setListingFilter] = useState<"PENDING" | "ALL">(
    "PENDING"
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const visibleListings =
    listingFilter === "PENDING"
      ? listings.filter((item) => item.status === "PENDING")
      : listings;

  const pendingListingsCount = listings.filter(
    (item) => item.status === "PENDING"
  ).length;
  const openReportsCount = reports.filter(
    (item) => item.status === "PENDING"
  ).length;

  async function moderateListing(
    id: string,
    status: "APPROVED" | "REJECTED" | "PAUSED"
  ) {
    setBusyId(id);
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: data.message || "Unable to update listing.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: data.message || "Listing updated.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error. Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function resolveReport(
    id: string,
    status: "RESOLVED" | "DISMISSED",
    pauseListing = false
  ) {
    setBusyId(id);
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, pauseListing }),
      });

      const data = await response.json();
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: data.message || "Unable to update report.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: data.message || "Report updated.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error. Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("listings")}
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
              activeTab === "listings"
                ? "bg-[#10251D] text-[#D9FF57]"
                : "border border-black/10 bg-white text-[#17251D] hover:bg-[#EEF1E9]"
            }`}
          >
            Listing Approvals ({listings.length})
            {pendingListingsCount > 0 && (
              <span className="ml-2 rounded-full bg-[#D9FF57] px-2 py-0.5 text-[11px] font-black text-[#10251D]">
                {pendingListingsCount} pending
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reports")}
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
              activeTab === "reports"
                ? "bg-[#10251D] text-[#D9FF57]"
                : "border border-black/10 bg-white text-[#17251D] hover:bg-[#EEF1E9]"
            }`}
          >
            Safety Reports ({reports.length})
            {openReportsCount > 0 && (
              <span className="ml-2 rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-black text-white">
                {openReportsCount} open
              </span>
            )}
          </button>
        </div>

        {activeTab === "listings" && (
          <div className="flex gap-2">
            {(["PENDING", "ALL"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setListingFilter(mode)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  listingFilter === mode
                    ? "bg-[#263CEB] text-white"
                    : "border border-black/10 bg-white text-[#535D67]"
                }`}
              >
                {mode === "PENDING" ? "Pending Queue" : "All Listings"}
              </button>
            ))}
          </div>
        )}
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

      {activeTab === "listings" ? (
        visibleListings.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-black/15 bg-white px-6 py-14 text-center">
            <p className="text-4xl">✓</p>
            <h2 className="mt-3 text-xl font-black text-[#17251D]">
              {listingFilter === "PENDING"
                ? "No listings waiting for approval"
                : "No parking listings found"}
            </h2>
            <p className="mt-2 text-sm text-[#78847B]">
              New homeowner submissions will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {visibleListings.map((listing) => (
              <article
                key={listing.id}
                className="rounded-3xl border border-[#E3E8DF] bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#78847B]">
                      {listing.locality ?? "Nearby"}, {listing.city} ·{" "}
                      {listing.parkingType.replaceAll("_", " ")}
                    </p>
                    <h3 className="mt-1 text-lg font-black text-[#17251D]">
                      {listing.title}
                    </h3>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider ${
                      listingStatusStyles[listing.status] ??
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {listing.status}
                  </span>
                </div>

                <div className="mt-4 rounded-2xl bg-[#F5F7F1] p-4 text-xs text-[#35483A]">
                  <p>
                    <span className="font-bold">Homeowner:</span>{" "}
                    {listing.homeownerName} ({listing.homeownerEmail})
                  </p>
                  <p className="mt-1">
                    <span className="font-bold">Address:</span>{" "}
                    {listing.exactAddress}
                  </p>
                  <p className="mt-1">
                    <span className="font-bold">Rates:</span>{" "}
                    {listing.hourlyPrice ? `₹${listing.hourlyPrice}/hr · ` : ""}
                    {listing.dailyPrice
                      ? `₹${listing.dailyPrice}/day`
                      : "Not set"}
                  </p>
                  <p className="mt-1 text-[#78847B]">
                    Submitted{" "}
                    {new Date(listing.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {listing.status !== "APPROVED" && (
                    <button
                      type="button"
                      disabled={busyId === listing.id}
                      onClick={() => moderateListing(listing.id, "APPROVED")}
                      className="rounded-xl bg-[#17633A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#114A2B] disabled:opacity-50"
                    >
                      Approve
                    </button>
                  )}

                  {listing.status !== "REJECTED" && (
                    <button
                      type="button"
                      disabled={busyId === listing.id}
                      onClick={() => moderateListing(listing.id, "REJECTED")}
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  )}

                  {listing.status === "APPROVED" && (
                    <button
                      type="button"
                      disabled={busyId === listing.id}
                      onClick={() => moderateListing(listing.id, "PAUSED")}
                      className="rounded-xl border border-black/15 px-4 py-2.5 text-xs font-bold text-[#535D67] hover:bg-[#F4F2E9] disabled:opacity-50"
                    >
                      Pause
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )
      ) : reports.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-black/15 bg-white px-6 py-14 text-center">
          <p className="text-4xl">🛡️</p>
          <h2 className="mt-3 text-xl font-black text-[#17251D]">
            No safety reports submitted
          </h2>
          <p className="mt-2 text-sm text-[#78847B]">
            Driver-reported listing issues will show up here for review.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {reports.map((report) => (
            <article
              key={report.id}
              className="rounded-3xl border border-[#E3E8DF] bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                    {report.reason.replaceAll("_", " ")}
                  </p>
                  <h3 className="mt-1 text-lg font-black text-[#17251D]">
                    {report.listing.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#78847B]">
                    {report.listing.locality ?? "Nearby"}, {report.listing.city}{" "}
                    · Listing status: {report.listing.status}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider ${
                    reportStatusStyles[report.status] ??
                    "bg-gray-100 text-gray-700"
                  }`}
                >
                  {report.status}
                </span>
              </div>

              <div className="mt-4 rounded-2xl bg-[#F5F7F1] p-4 text-xs text-[#35483A]">
                <p>
                  <span className="font-bold">Reported by:</span>{" "}
                  {report.reporterName} ({report.reporterEmail})
                </p>
                {report.description && (
                  <p className="mt-2 leading-5 text-[#17251D]">
                    &ldquo;{report.description}&rdquo;
                  </p>
                )}
              </div>

              {report.status === "PENDING" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => resolveReport(report.id, "RESOLVED", true)}
                    className="rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-50"
                  >
                    Resolve &amp; Pause Listing
                  </button>
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => resolveReport(report.id, "RESOLVED", false)}
                    className="rounded-xl bg-[#17633A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#114A2B] disabled:opacity-50"
                  >
                    Resolve Only
                  </button>
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => resolveReport(report.id, "DISMISSED", false)}
                    className="rounded-xl border border-black/15 px-4 py-2.5 text-xs font-bold text-[#535D67] hover:bg-[#F4F2E9] disabled:opacity-50"
                  >
                    Dismiss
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
