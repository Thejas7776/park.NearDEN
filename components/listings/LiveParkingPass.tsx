"use client";

import { motion } from "motion/react";
import type { ParkingTypeValue, VehicleTypeValue } from "./BlueprintBayCanvas";

export type PassCheckpoint = {
  id: string;
  label: string;
  done: boolean;
  onJump: () => void;
};

function buildBarcodeBars(seed: string): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return Array.from({ length: 28 }, (_, index) => {
    const val = Math.abs(Math.imul(hash ^ (index * 37), 2654435761));
    return (val % 3) + 1;
  });
}

export default function LiveParkingPass({
  title,
  parkingType,
  vehicleTypes,
  dailyPrice,
  hourlyPrice,
  cityName,
  localityName,
  latitude,
  longitude,
  badges,
  checkpoints,
  readiness,
  submitting,
  submitted,
  canSubmit,
}: {
  title: string;
  parkingType: ParkingTypeValue;
  vehicleTypes: VehicleTypeValue[];
  dailyPrice: string;
  hourlyPrice: string;
  cityName: string;
  localityName: string;
  latitude: string;
  longitude: string;
  badges: string[];
  checkpoints: PassCheckpoint[];
  readiness: number;
  submitting: boolean;
  submitted: boolean;
  canSubmit: boolean;
}) {
  const numericDaily = dailyPrice ? Number(dailyPrice) : 0;
  const numericHourly = hourlyPrice ? Number(hourlyPrice) : 0;
  const locationLabel = [localityName, cityName].filter(Boolean).join(", ");
  const hasPin = latitude !== "" && longitude !== "";
  const coordStamp = hasPin
    ? `${Number(latitude).toFixed(4)}° N · ${Number(longitude).toFixed(4)}° E`
    : "PIN NOT LOCKED";

  const bars = buildBarcodeBars(
    `${title}|${parkingType}|${cityName}|${latitude}|${dailyPrice}`
  );

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#1E3B2E] bg-[#0B1E17] text-white shadow-[0_28px_70px_rgba(11,30,23,0.28)]">
      {/* Decorative glow */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#D9FF57]/15 blur-3xl" />

      {/* Pass Header */}
      <div className="relative px-5 pb-4 pt-5 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D9FF57] text-xs font-black text-[#0B1E17]">
              P
            </span>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9FF57]">
              SMART PASS PREVIEW
            </p>
          </div>
          <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[10px] font-bold text-[#B6CCC0]">
            {readiness}% READY
          </span>
        </div>

        {/* Readiness Bay LEDs */}
        <div className="mt-3.5 grid grid-cols-5 gap-1.5">
          {checkpoints.map((cp) => (
            <button
              key={cp.id}
              type="button"
              onClick={cp.onJump}
              title={`Jump to ${cp.label}`}
              className="group text-left"
            >
              <div
                className={`h-1.5 w-full rounded-full transition-all duration-300 ${
                  cp.done
                    ? "bg-[#D9FF57] shadow-[0_0_8px_rgba(217,255,87,0.6)]"
                    : "bg-white/15 group-hover:bg-white/30"
                }`}
              />
            </button>
          ))}
        </div>

        <h3 className="mt-5 text-xl font-black leading-snug tracking-tight text-white">
          {title.trim() || "Untitled Neighbourhood Bay"}
        </h3>
        <p className="mt-1 text-xs font-medium text-[#9CB3A6]">
          ⌖ {locationLabel || "Select your city & pin location"}
        </p>

        {/* Live Badges */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#D9FF57] px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#0B1E17]">
            {parkingType.replaceAll("_", " ")}
          </span>
          {vehicleTypes.map((vehicle) => (
            <span
              key={vehicle}
              className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white"
            >
              {vehicle}
            </span>
          ))}
          {badges.slice(0, 3).map((badge) => (
            <span
              key={badge}
              className="rounded-full border border-[#D9FF57]/30 bg-[#D9FF57]/10 px-2.5 py-1 text-[10px] font-semibold text-[#D9FF57]"
            >
              {badge}
            </span>
          ))}
        </div>
      </div>

      {/* Perforated ticket divider */}
      <div className="relative flex items-center py-2">
        <span className="h-5 w-5 -translate-x-2.5 rounded-full bg-[#F4F2E9]" />
        <div className="h-px flex-1 border-t border-dashed border-white/25" />
        <span className="h-5 w-5 translate-x-2.5 rounded-full bg-[#F4F2E9]" />
      </div>

      {/* Rate & Coordinates Section */}
      <div className="relative px-5 pb-5 pt-2 sm:px-6">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
          <div>
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#8DA899]">
              DAILY RATE
            </p>
            <p className="mt-1 text-2xl font-black tabular-nums text-[#D9FF57]">
              {numericDaily > 0
                ? `₹${numericDaily.toLocaleString("en-IN")}`
                : "₹—"}
            </p>
          </div>
          <div className="border-l border-white/10 pl-3">
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#8DA899]">
              HOURLY RATE
            </p>
            <p className="mt-1 text-2xl font-black tabular-nums text-white">
              {numericHourly > 0
                ? `₹${numericHourly.toLocaleString("en-IN")}`
                : "Opt."}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-[#8DA899]">
          <span>{coordStamp}</span>
          <span className={hasPin ? "text-[#D9FF57]" : "text-amber-300"}>
            {hasPin ? "● LOCKED" : "○ PENDING"}
          </span>
        </div>

        {/* Deterministic Pass Barcode */}
        <div
          className="mt-4 flex h-9 items-end justify-between gap-[2px] rounded-xl bg-white/[0.04] px-3 py-2"
          aria-hidden="true"
        >
          {bars.map((width, index) => (
            <span
              key={index}
              className="h-full rounded-sm bg-white/75"
              style={{
                width: `${width * 1.6}px`,
                opacity: index % 4 === 0 ? 0.95 : 0.45,
              }}
            />
          ))}
        </div>

        {/* Interactive Checklist */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {checkpoints.map((cp) => (
            <button
              key={cp.id}
              type="button"
              onClick={cp.onJump}
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                cp.done
                  ? "bg-[#17633A]/50 text-[#A7F3C0]"
                  : "bg-white/10 text-white/70 hover:bg-white/20"
              }`}
            >
              {cp.done ? "✓" : "○"} {cp.label}
            </button>
          ))}
        </div>

        {/* Mint & Submit CTA */}
        <div className="mt-5">
          {submitted ? (
            <motion.div
              initial={{ scale: 0.9, opacity: 0, rotate: -3 }}
              animate={{ scale: 1, opacity: 1, rotate: -1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="rounded-2xl border-2 border-[#D9FF57] bg-[#D9FF57]/15 py-3 text-center font-mono text-xs font-black uppercase tracking-[0.22em] text-[#D9FF57]"
            >
              ✓ STAMPED · SENT FOR REVIEW
            </motion.div>
          ) : (
            <button
              type="submit"
              disabled={!canSubmit || submitting}
              className="min-h-[48px] w-full rounded-2xl bg-[#D9FF57] px-5 py-3.5 text-sm font-black text-[#0B1E17] shadow-[0_10px_28px_rgba(217,255,87,0.22)] transition hover:-translate-y-0.5 hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
            >
              {submitting
                ? "Minting your parking pass..."
                : "Mint & Submit Space →"}
            </button>
          )}
          <p className="mt-2.5 text-center text-[10px] text-[#8DA899]">
            Exact address stays blurred until a booking is confirmed.
          </p>
        </div>
      </div>
    </div>
  );
}
