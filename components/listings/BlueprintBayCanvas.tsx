"use client";

import { motion, AnimatePresence } from "motion/react";

export type ParkingTypeValue = "OPEN" | "COVERED" | "GARAGE" | "PRIVATE_SLOT";
export type VehicleTypeValue = "BIKE" | "CAR" | "SUV" | "OTHER";

const shelterMeta: Record<
  ParkingTypeValue,
  { label: string; tag: string; note: string; badge: string }
> = {
  OPEN: {
    label: "Open Bay",
    tag: "SUNLIGHT & BREEZE",
    note: "Uncovered flat bay with fast pull-in access.",
    badge: "OPEN AIR",
  },
  COVERED: {
    label: "Covered Canopy",
    tag: "RAIN & SUN SHIELD",
    note: "Overhead sheet or portico protects against Mysuru showers & heat.",
    badge: "SHELTERED",
  },
  GARAGE: {
    label: "Enclosed Garage",
    tag: "LOCK & SHUTTER",
    note: "Full side walls with rolling shutter or lockable gate.",
    badge: "SECURED",
  },
  PRIVATE_SLOT: {
    label: "Reserved Slot",
    tag: "DEDICATED & MARKED",
    note: "Numbered apartment or compound bay reserved solely for one vehicle.",
    badge: "VIP BAY",
  },
};

const vehicleMeta: Record<
  VehicleTypeValue,
  { label: string; size: string; slotX: number; slotY: number }
> = {
  BIKE: { label: "Two-Wheeler", size: "Compact", slotX: 52, slotY: 96 },
  CAR: { label: "Hatch / Sedan", size: "Standard", slotX: 132, slotY: 82 },
  SUV: { label: "SUV / MUV", size: "Full-size", slotX: 230, slotY: 74 },
  OTHER: { label: "Van / Other", size: "Extra room", slotX: 330, slotY: 76 },
};

function VehicleSvg({ type }: { type: VehicleTypeValue }) {
  if (type === "BIKE") {
    return (
      <g>
        <rect x="6" y="4" width="16" height="44" rx="8" fill="#173B2B" opacity="0.22" transform="translate(3,4)" />
        <rect x="6" y="4" width="16" height="44" rx="8" fill="#D9FF57" stroke="#0B1E17" strokeWidth="2" />
        <rect x="10" y="10" width="8" height="10" rx="2" fill="#0B1E17" />
        <line x1="2" y1="14" x2="26" y2="14" stroke="#0B1E17" strokeWidth="3" strokeLinecap="round" />
        <circle cx="14" cy="39" r="3" fill="#0B1E17" />
        <circle cx="14" cy="7" r="2" fill="#FFFBEB" />
      </g>
    );
  }

  if (type === "CAR") {
    return (
      <g>
        <rect x="0" y="0" width="44" height="78" rx="12" fill="#0B1E17" opacity="0.2" transform="translate(4,5)" />
        <rect x="0" y="0" width="44" height="78" rx="12" fill="#F4F2E9" stroke="#0B1E17" strokeWidth="2.2" />
        <rect x="6" y="16" width="32" height="42" rx="8" fill="#173B2B" opacity="0.88" />
        <rect x="8" y="23" width="28" height="24" rx="5" fill="#789287" opacity="0.5" />
        <rect x="5" y="4" width="10" height="4" rx="2" fill="#D9FF57" />
        <rect x="29" y="4" width="10" height="4" rx="2" fill="#D9FF57" />
        <rect x="5" y="70" width="10" height="3" rx="1.5" fill="#E11D48" />
        <rect x="29" y="70" width="10" height="3" rx="1.5" fill="#E11D48" />
      </g>
    );
  }

  if (type === "SUV") {
    return (
      <g>
        <rect x="0" y="0" width="52" height="90" rx="12" fill="#0B1E17" opacity="0.22" transform="translate(4,5)" />
        <rect x="0" y="0" width="52" height="90" rx="12" fill="#1D4938" stroke="#D9FF57" strokeWidth="2.2" />
        <rect x="6" y="15" width="40" height="58" rx="7" fill="#0B1E17" opacity="0.8" />
        <rect x="10" y="24" width="32" height="38" rx="4" fill="#2A5E4A" />
        <line x1="12" y1="30" x2="40" y2="30" stroke="#D9FF57" strokeOpacity="0.45" strokeWidth="2" />
        <line x1="12" y1="54" x2="40" y2="54" stroke="#D9FF57" strokeOpacity="0.45" strokeWidth="2" />
        <rect x="6" y="4" width="11" height="4" rx="2" fill="#FEF08A" />
        <rect x="35" y="4" width="11" height="4" rx="2" fill="#FEF08A" />
        <rect x="6" y="82" width="11" height="3" rx="1.5" fill="#FB7185" />
        <rect x="35" y="82" width="11" height="3" rx="1.5" fill="#FB7185" />
      </g>
    );
  }

  return (
    <g>
      <rect x="0" y="0" width="52" height="86" rx="9" fill="#0B1E17" opacity="0.2" transform="translate(4,5)" />
      <rect x="0" y="0" width="52" height="86" rx="9" fill="#E8C989" stroke="#0B1E17" strokeWidth="2.2" />
      <rect x="5" y="11" width="42" height="16" rx="4" fill="#0B1E17" opacity="0.85" />
      <rect x="6" y="34" width="40" height="44" rx="5" fill="#F4F2E9" opacity="0.55" />
      <rect x="12" y="44" width="28" height="24" rx="4" stroke="#0B1E17" strokeWidth="1.4" strokeDasharray="3 3" fill="none" />
      <rect x="6" y="4" width="10" height="4" rx="2" fill="#FFFBEB" />
      <rect x="36" y="4" width="10" height="4" rx="2" fill="#FFFBEB" />
    </g>
  );
}

export default function BlueprintBayCanvas({
  parkingType,
  vehicleTypes,
  onSelectParkingType,
  onToggleVehicle,
}: {
  parkingType: ParkingTypeValue;
  vehicleTypes: VehicleTypeValue[];
  onSelectParkingType: (value: ParkingTypeValue) => void;
  onToggleVehicle: (value: VehicleTypeValue) => void;
}) {
  const activeShelter = shelterMeta[parkingType];

  return (
    <div className="space-y-5">
      {/* Interactive SVG Top-Down Bay Blueprint */}
      <div className="relative overflow-hidden rounded-3xl border border-[#1E3B2E] bg-[#0B1E17] p-3 text-white shadow-[inset_0_1px_0_rgba(217,255,87,0.15)] sm:p-5">
        {/* Blueprint grid overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(217,255,87,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(217,255,87,0.22) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#D9FF57] shadow-[0_0_10px_#D9FF57]" />
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9FF57]">
              LIVE BAY BLUEPRINT · {activeShelter.badge}
            </p>
          </div>
          <p className="font-mono text-[10px] text-[#97B1A3]">
            {vehicleTypes.length}/4 VEHICLES PARKED
          </p>
        </div>

        <svg
          viewBox="0 0 420 220"
          className="relative z-10 h-auto w-full select-none"
          role="img"
          aria-label={`Interactive parking bay blueprint configured as ${activeShelter.label} with ${vehicleTypes.length} vehicle types selected`}
        >
          {/* Street lane at bottom */}
          <rect x="0" y="188" width="420" height="32" fill="#07130E" />
          <line
            x1="0"
            y1="204"
            x2="420"
            y2="204"
            stroke="#D9FF57"
            strokeOpacity="0.25"
            strokeWidth="2"
            strokeDasharray="12 12"
          />
          <text
            x="210"
            y="214"
            textAnchor="middle"
            fill="#789287"
            fontSize="8"
            fontFamily="monospace"
            letterSpacing="3"
          >
            STREET ACCESS
          </text>

          {/* Parking Bay Concrete Pad */}
          <rect
            x="20"
            y="20"
            width="380"
            height="168"
            rx="16"
            fill="#142C22"
            stroke={parkingType === "GARAGE" ? "#D9FF57" : "rgba(217,255,87,0.4)"}
            strokeWidth={parkingType === "GARAGE" ? "5" : "2"}
            strokeDasharray={parkingType === "OPEN" ? "8 6" : undefined}
          />

          {/* Painted individual slot outlines */}
          {[
            { id: "BIKE", x: 34, w: 64 },
            { id: "CAR", x: 108, w: 92 },
            { id: "SUV", x: 210, w: 92 },
            { id: "OTHER", x: 312, w: 78 },
          ].map((slot) => {
            const occupied = vehicleTypes.includes(slot.id as VehicleTypeValue);
            return (
              <g
                key={slot.id}
                onClick={() => onToggleVehicle(slot.id as VehicleTypeValue)}
                className="cursor-pointer"
              >
                <rect
                  x={slot.x}
                  y="36"
                  width={slot.w}
                  height="140"
                  rx="10"
                  fill={
                    occupied
                      ? "rgba(217,255,87,0.08)"
                      : "rgba(255,255,255,0.02)"
                  }
                  stroke={
                    occupied
                      ? "rgba(217,255,87,0.7)"
                      : "rgba(255,255,255,0.14)"
                  }
                  strokeWidth="1.5"
                  strokeDasharray={occupied ? undefined : "5 5"}
                />
                {!occupied && (
                  <text
                    x={slot.x + slot.w / 2}
                    y="112"
                    textAnchor="middle"
                    fill="#789287"
                    fontSize="9"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    + {slot.id}
                  </text>
                )}
              </g>
            );
          })}

          {/* Open-air sunlight arcs */}
          {parkingType === "OPEN" && (
            <g opacity="0.55">
              <circle cx="378" cy="40" r="10" fill="#FACC15" opacity="0.7" />
              <line x1="362" y1="26" x2="352" y2="16" stroke="#FACC15" strokeWidth="2" />
              <line x1="360" y1="40" x2="346" y2="40" stroke="#FACC15" strokeWidth="2" />
              <line x1="378" y1="56" x2="378" y2="66" stroke="#FACC15" strokeWidth="2" />
            </g>
          )}

          {/* Private slot stencil & bollards */}
          {parkingType === "PRIVATE_SLOT" && (
            <g>
              <text
                x="210"
                y="32"
                textAnchor="middle"
                fill="#D9FF57"
                fontSize="8"
                fontFamily="monospace"
                fontWeight="bold"
                letterSpacing="4"
                opacity="0.85"
              >
                ★ RESERVED PRIVATE BAY ★
              </text>
              <circle cx="32" cy="184" r="5" fill="#D9FF57" stroke="#0B1E17" strokeWidth="2" />
              <circle cx="388" cy="184" r="5" fill="#D9FF57" stroke="#0B1E17" strokeWidth="2" />
            </g>
          )}

          {/* Parked Vehicles (animated slide-in) */}
          <AnimatePresence>
            {vehicleTypes.map((type) => {
              const meta = vehicleMeta[type];
              return (
                <g
                  key={type}
                  transform={`translate(${meta.slotX}, ${meta.slotY})`}
                  onClick={() => onToggleVehicle(type)}
                  className="cursor-pointer"
                >
                  <motion.g
                    initial={{ opacity: 0, y: 75 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 75 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  >
                    <VehicleSvg type={type} />
                  </motion.g>
                </g>
              );
            })}
          </AnimatePresence>

          {/* Covered Canopy Roof Truss Overlay */}
          {parkingType === "COVERED" && (
            <g pointerEvents="none">
              <rect
                x="20"
                y="18"
                width="380"
                height="24"
                rx="8"
                fill="rgba(217,255,87,0.18)"
                stroke="#D9FF57"
                strokeWidth="1.5"
              />
              {[60, 120, 180, 240, 300, 360].map((x) => (
                <line
                  key={x}
                  x1={x}
                  y1="18"
                  x2={x}
                  y2="42"
                  stroke="#D9FF57"
                  strokeOpacity="0.4"
                  strokeWidth="1.5"
                />
              ))}
              <text
                x="210"
                y="33"
                textAnchor="middle"
                fill="#D9FF57"
                fontSize="8"
                fontFamily="monospace"
                letterSpacing="3"
              >
                OVERHEAD CANOPY ROOF
              </text>
            </g>
          )}

          {/* Enclosed Garage Rolling Shutter */}
          {parkingType === "GARAGE" && (
            <g pointerEvents="none">
              <rect
                x="110"
                y="182"
                width="200"
                height="10"
                rx="3"
                fill="#D9FF57"
              />
              <text
                x="210"
                y="190"
                textAnchor="middle"
                fill="#0B1E17"
                fontSize="6.5"
                fontFamily="monospace"
                fontWeight="bold"
                letterSpacing="2"
              >
                LOCKABLE SHUTTER
              </text>
            </g>
          )}
        </svg>

        <p className="relative z-10 mt-2.5 text-center text-[11px] text-[#A2B8AC]">
          Tap any slot right on the blueprint (or the vehicle pills below) to
          park &amp; unpark allowed vehicles.
        </p>
      </div>

      {/* Shelter Switcher */}
      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#315D40]">
            Roof &amp; Enclosure
          </p>
          <span className="text-[11px] font-semibold text-[#6F7E74]">
            {activeShelter.note}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {(Object.keys(shelterMeta) as ParkingTypeValue[]).map((key) => {
            const active = parkingType === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectParkingType(key)}
                className={`min-h-[64px] rounded-2xl border p-3 text-left transition ${
                  active
                    ? "border-[#10251D] bg-[#10251D] text-white shadow-md"
                    : "border-[#DCE3D7] bg-white text-[#17251D] hover:border-[#789200]"
                }`}
              >
                <p
                  className={`text-[9px] font-bold uppercase tracking-[0.14em] ${
                    active ? "text-[#D9FF57]" : "text-[#789200]"
                  }`}
                >
                  {shelterMeta[key].tag}
                </p>
                <p className="mt-1 text-xs font-black">
                  {shelterMeta[key].label}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Vehicle Fleet Dock */}
      <div>
        <p className="mb-2 text-xs font-black uppercase tracking-[0.16em] text-[#315D40]">
          Fleet Dock (Select 1 or more)
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {(Object.keys(vehicleMeta) as VehicleTypeValue[]).map((vehicle) => {
            const parked = vehicleTypes.includes(vehicle);
            return (
              <button
                key={vehicle}
                type="button"
                aria-pressed={parked}
                onClick={() => onToggleVehicle(vehicle)}
                className={`min-h-[58px] rounded-2xl border px-3 py-2.5 text-left transition ${
                  parked
                    ? "border-[#17633A] bg-[#E8F6EC] text-[#0E3F24] ring-2 ring-[#17633A]/15"
                    : "border-[#DCE3D7] bg-white text-[#35483A] hover:border-[#789200]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black">
                    {vehicleMeta[vehicle].label}
                  </span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black ${
                      parked
                        ? "bg-[#17633A] text-[#D9FF57]"
                        : "bg-[#EEF1E9] text-[#849087]"
                    }`}
                  >
                    {parked ? "✓" : "+"}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-[#6E7D73]">
                  {vehicleMeta[vehicle].size}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
