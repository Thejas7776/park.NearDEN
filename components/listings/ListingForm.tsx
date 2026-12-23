"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import BlueprintBayCanvas, {
  type ParkingTypeValue,
  type VehicleTypeValue,
} from "./BlueprintBayCanvas";
import LiveParkingPass, { type PassCheckpoint } from "./LiveParkingPass";

const LocationPickerMap = dynamic(() => import("./LocationPickerMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[250px] items-center justify-center rounded-2xl bg-[#EEF1E9] text-sm text-[#778078] sm:h-[320px]">
      Loading radar map...
    </div>
  ),
});

type Locality = {
  id: string;
  name: string;
  isPriority: boolean;
};

type City = {
  id: string;
  name: string;
  state: string;
  localities: Locality[];
};

type FormErrors = Record<string, string[]>;

const VIBE_BADGES = [
  "CCTV Ready",
  "Wide Gate",
  "Easy Night Entry",
  "Shaded Spot",
  "EV Socket",
  "24/7 Access",
];

const DAILY_PRESETS = [60, 100, 150, 220, 350];
const HOURLY_PRESETS = [20, 30, 50, 75];

const TITLE_ADJECTIVES: Record<ParkingTypeValue, string[]> = {
  OPEN: ["Easy-Access", "Breezy", "Sunny", "Spacious"],
  COVERED: ["Shaded", "Rain-Safe", "Sheltered", "Cool"],
  GARAGE: ["Lockable", "Enclosed", "Secure", "Private"],
  PRIVATE_SLOT: ["Reserved", "Dedicated", "Quiet", "Premium"],
};

function composeTitle(
  parkingType: ParkingTypeValue,
  localityName: string,
  cityName: string,
  variant: number
): string {
  const adjectives = TITLE_ADJECTIVES[parkingType];
  const adj = adjectives[variant % adjectives.length];
  const noun =
    parkingType === "GARAGE"
      ? "Garage"
      : parkingType === "PRIVATE_SLOT"
        ? "Private Bay"
        : parkingType === "COVERED"
          ? "Covered Spot"
          : "Parking Bay";
  const area = localityName || cityName || "Mysuru";
  return `${adj} ${noun} · ${area}`.slice(0, 100);
}

export default function ListingForm() {
  const router = useRouter();

  const [cities, setCities] = useState<City[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [parkingType, setParkingType] = useState<ParkingTypeValue>("COVERED");
  const [vehicleTypes, setVehicleTypes] = useState<VehicleTypeValue[]>(["CAR"]);
  const [dailyPrice, setDailyPrice] = useState("150");
  const [enableHourly, setEnableHourly] = useState(false);
  const [hourlyPrice, setHourlyPrice] = useState("30");

  const [cityId, setCityId] = useState("");
  const [localityId, setLocalityId] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [exactAddress, setExactAddress] = useState("");

  const [selectedBadges, setSelectedBadges] = useState<string[]>([
    "Wide Gate",
  ]);
  const [titleVariant, setTitleVariant] = useState(0);
  const [customTitle, setCustomTitle] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [showCustomizeText, setShowCustomizeText] = useState(false);

  useEffect(() => {
    async function loadLocations() {
      try {
        const response = await fetch("/api/locations");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load locations.");
        }

        const availableCities: City[] = result.cities ?? [];
        setCities(availableCities);

        const mysuru = availableCities.find(
          (city) => city.name.toLowerCase() === "mysuru"
        );
        const defaultCity = mysuru ?? availableCities[0];
        if (defaultCity) {
          setCityId(defaultCity.id);
        }
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load locations."
        );
      } finally {
        setLoadingLocations(false);
      }
    }

    loadLocations();
  }, []);

  const selectedCity = cities.find((city) => city.id === cityId);
  const selectedLocality = selectedCity?.localities.find(
    (loc) => loc.id === localityId
  );

  const generatedTitle = useMemo(
    () =>
      composeTitle(
        parkingType,
        selectedLocality?.name ?? "",
        selectedCity?.name ?? "Mysuru",
        titleVariant
      ),
    [parkingType, selectedLocality?.name, selectedCity?.name, titleVariant]
  );

  const finalTitle = customTitle.trim() || generatedTitle;

  const finalDescription = useMemo(() => {
    if (customDescription.trim()) return customDescription.trim();
    if (selectedBadges.length === 0) return "";
    return `Highlights: ${selectedBadges.join(" · ")}.`;
  }, [customDescription, selectedBadges]);

  const numericDaily = Number(dailyPrice) || 0;
  const hasPin = latitude !== "" && longitude !== "";
  const hasValidAddress = exactAddress.trim().length >= 10;
  const hasValidPrice = numericDaily > 0;
  const hasVehicles = vehicleTypes.length > 0;
  const hasValidTitle = finalTitle.length >= 5;

  function jumpToDeck(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const checkpoints: PassCheckpoint[] = [
    {
      id: "bay",
      label: "Bay",
      done: hasVehicles,
      onJump: () => jumpToDeck("deck-bay"),
    },
    {
      id: "radar",
      label: "GPS Pin",
      done: hasPin && Boolean(cityId),
      onJump: () => jumpToDeck("deck-radar"),
    },
    {
      id: "address",
      label: "Address",
      done: hasValidAddress,
      onJump: () => jumpToDeck("deck-address"),
    },
    {
      id: "price",
      label: "Rate",
      done: hasValidPrice,
      onJump: () => jumpToDeck("deck-rate"),
    },
    {
      id: "identity",
      label: "Pass Name",
      done: hasValidTitle,
      onJump: () => jumpToDeck("deck-identity"),
    },
  ];

  const completedCount = checkpoints.filter((c) => c.done).length;
  const readiness = Math.round((completedCount / checkpoints.length) * 100);
  const canSubmit = completedCount === checkpoints.length && !loadingLocations;

  function toggleVehicle(vehicle: VehicleTypeValue) {
    setVehicleTypes((previous) =>
      previous.includes(vehicle)
        ? previous.filter((item) => item !== vehicle)
        : [...previous, vehicle]
    );
    setErrors((prev) => ({ ...prev, vehicleTypes: [] }));
  }

  function toggleBadge(badge: string) {
    setSelectedBadges((previous) =>
      previous.includes(badge)
        ? previous.filter((item) => item !== badge)
        : [...previous, badge]
    );
  }

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      setErrorMessage("Your browser does not support location access.");
      return;
    }

    setGettingLocation(true);
    setErrorMessage("");
    setMessage("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toString());
        setLongitude(position.coords.longitude.toString());
        setGettingLocation(false);
        setMessage("GPS locked! Drag the pin if you want to fine-tune the gate.");
      },
      (error) => {
        setGettingLocation(false);
        if (error.code === error.PERMISSION_DENIED) {
          setErrorMessage(
            "Location permission was denied. Tap directly on the map instead."
          );
        } else {
          setErrorMessage(
            "Unable to lock GPS right now. You can drop a pin right on the map."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }

  function handleMapLocationChange(lat: number, lng: number) {
    setLatitude(lat.toString());
    setLongitude(lng.toString());
    setMessage("Pin dropped on map. Your exact coordinates stay private.");
    setErrorMessage("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || submitted) return;

    if (!canSubmit) {
      setErrorMessage("Finish the remaining checkpoints on your Smart Pass first.");
      return;
    }

    setSubmitting(true);
    setMessage("");
    setErrorMessage("");
    setErrors({});

    try {
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: finalTitle,
          description: finalDescription || undefined,
          parkingType,
          vehicleTypes,
          hourlyPrice:
            enableHourly && Number(hourlyPrice) > 0
              ? Number(hourlyPrice)
              : null,
          dailyPrice: Number(dailyPrice),
          exactAddress: exactAddress.trim(),
          cityId,
          localityId: localityId || undefined,
          latitude: Number(latitude),
          longitude: Number(longitude),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.errors) {
          setErrors(result.errors);
        }
        throw new Error(
          result.message || "Unable to submit your parking listing."
        );
      }

      setSubmitted(true);
      setMessage("Your parking pass has been stamped and sent for admin approval!");

      setTimeout(() => {
        router.push("/dashboard/listings");
        router.refresh();
      }, 1400);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-[#D8E0D4] bg-[#FBFBF9] px-3.5 py-3 text-sm text-[#14271E] outline-none transition focus:border-[#10251D] focus:bg-white focus:ring-2 focus:ring-[#D9FF57]/50";

  return (
    <form onSubmit={handleSubmit} className="mt-6">
      {/* Mobile sticky readiness bar */}
      <div className="sticky top-2 z-30 mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#1E3B2E] bg-[#0B1E17]/95 px-4 py-2.5 text-white shadow-lg backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs font-black text-[#D9FF57]">
            {readiness}%
          </span>
          <div className="flex gap-1">
            {checkpoints.map((cp) => (
              <button
                key={cp.id}
                type="button"
                onClick={cp.onJump}
                aria-label={`Jump to ${cp.label}`}
                className={`h-2 w-5 rounded-full transition ${
                  cp.done ? "bg-[#D9FF57]" : "bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => jumpToDeck("pass-preview")}
          className="rounded-full bg-[#D9FF57] px-3 py-1 text-[11px] font-black text-[#0B1E17]"
        >
          View Pass ↓
        </button>
      </div>

      {/* Main 2-column Live Studio layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.22fr_0.78fr] lg:items-start lg:gap-7">
        {/* LEFT: Interactive Studio Decks */}
        <div className="space-y-6">
          {/* DECK 1: Interactive Blueprint Bay */}
          <section
            id="deck-bay"
            className="scroll-mt-20 rounded-[28px] border border-[#DDE4D8] bg-white p-4 shadow-sm sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#789200]">
                  STUDIO 01 · ARCHITECT
                </p>
                <h2 className="mt-1 text-xl font-black text-[#14271E]">
                  Build your parking bay live
                </h2>
              </div>
              <span className="rounded-full bg-[#EEF4E8] px-3 py-1 text-[11px] font-bold text-[#315D40]">
                Interactive Floorplan
              </span>
            </div>

            <BlueprintBayCanvas
              parkingType={parkingType}
              vehicleTypes={vehicleTypes}
              onSelectParkingType={setParkingType}
              onToggleVehicle={toggleVehicle}
            />

            {errors.vehicleTypes?.map((err) => (
              <p key={err} className="mt-3 text-xs font-semibold text-red-600">
                {err}
              </p>
            ))}
          </section>

          {/* DECK 2: Radar Pinpoint Location */}
          <section
            id="deck-radar"
            className="scroll-mt-20 rounded-[28px] border border-[#DDE4D8] bg-white p-4 shadow-sm sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#789200]">
                  STUDIO 02 · RADAR DROP
                </p>
                <h2 className="mt-1 text-xl font-black text-[#14271E]">
                  Lock your gate coordinates
                </h2>
              </div>

              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={gettingLocation}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#10251D] px-4 py-2 text-xs font-bold text-[#D9FF57] transition hover:bg-[#1D4435] disabled:opacity-60"
              >
                <span className={gettingLocation ? "animate-pulse" : ""}>◎</span>
                {gettingLocation ? "Locking GPS..." : "Lock My GPS"}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-[#35483A]">
                  City *
                </label>
                <select
                  required
                  disabled={loadingLocations}
                  value={cityId}
                  onChange={(e) => {
                    setCityId(e.target.value);
                    setLocalityId("");
                  }}
                  className={inputClass}
                >
                  <option value="">
                    {loadingLocations ? "Loading cities..." : "Select city"}
                  </option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}, {city.state}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#35483A]">
                  Neighbourhood / Locality
                  <span className="ml-1 font-normal text-[#849087]">
                    (Opt.)
                  </span>
                </label>
                <select
                  disabled={!selectedCity}
                  value={localityId}
                  onChange={(e) => setLocalityId(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Any locality</option>
                  {selectedCity?.localities.map((locality) => (
                    <option key={locality.id} value={locality.id}>
                      {locality.name}
                      {locality.isPriority ? " ★" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <LocationPickerMap
                latitude={latitude ? Number(latitude) : null}
                longitude={longitude ? Number(longitude) : null}
                onLocationChange={handleMapLocationChange}
              />
            </div>

            {/* Live LAT/LNG Instrument Strip */}
            <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-[#0B1E17] px-4 py-3 font-mono text-xs text-white">
              <div>
                <span className="text-[10px] text-[#8DA899]">LAT </span>
                <span className={hasPin ? "text-[#D9FF57]" : "text-white/40"}>
                  {hasPin ? Number(latitude).toFixed(6) : "— . ————"}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-[#8DA899]">LNG </span>
                <span className={hasPin ? "text-[#D9FF57]" : "text-white/40"}>
                  {hasPin ? Number(longitude).toFixed(6) : "— . ————"}
                </span>
              </div>
            </div>

            {/* Vaulted Private Address */}
            <div id="deck-address" className="mt-4 scroll-mt-20">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#35483A]">
                  Vaulted Street Address *
                </label>
                <span className="rounded-full bg-[#EDF5EE] px-2.5 py-0.5 text-[10px] font-bold text-[#17633A]">
                  Hidden until booked
                </span>
              </div>
              <textarea
                required
                minLength={10}
                maxLength={300}
                rows={2}
                value={exactAddress}
                onChange={(e) => setExactAddress(e.target.value)}
                placeholder="House no., gate landmark, cross road..."
                className={inputClass}
              />
              {errors.exactAddress?.map((err) => (
                <p key={err} className="mt-1 text-xs text-red-600">
                  {err}
                </p>
              ))}
            </div>
          </section>

          {/* DECK 3: Earning Dial & Projection */}
          <section
            id="deck-rate"
            className="scroll-mt-20 rounded-[28px] border border-[#DDE4D8] bg-white p-4 shadow-sm sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#789200]">
                  STUDIO 03 · EARNING DIAL
                </p>
                <h2 className="mt-1 text-xl font-black text-[#14271E]">
                  Dial your rate &amp; preview income
                </h2>
              </div>
              <span className="text-2xl font-black tabular-nums text-[#10251D]">
                ₹{numericDaily > 0 ? numericDaily.toLocaleString("en-IN") : "0"}
                <span className="ml-1 text-xs font-semibold text-[#77857B]">
                  /day
                </span>
              </span>
            </div>

            <input
              type="range"
              min="30"
              max="600"
              step="10"
              value={Math.min(600, Math.max(30, numericDaily || 150))}
              onChange={(e) => setDailyPrice(e.target.value)}
              aria-label="Daily rate slider"
              className="h-2.5 w-full cursor-pointer appearance-none rounded-full bg-[#E5EBDF] accent-[#10251D]"
            />

            <div className="mt-3 flex flex-wrap gap-2">
              {DAILY_PRESETS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setDailyPrice(String(amount))}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    numericDaily === amount
                      ? "bg-[#10251D] text-[#D9FF57]"
                      : "border border-[#DCE3D7] bg-[#F8FAF6] text-[#35483A] hover:border-[#789200]"
                  }`}
                >
                  ₹{amount}
                </button>
              ))}
              <input
                type="number"
                min="1"
                max="100000"
                step="0.01"
                value={dailyPrice}
                onChange={(e) => setDailyPrice(e.target.value)}
                aria-label="Custom daily price"
                placeholder="Custom"
                className="w-28 rounded-full border border-[#DCE3D7] bg-white px-3 py-1.5 text-xs font-bold text-[#10251D] outline-none focus:border-[#10251D]"
              />
            </div>

            {/* Monthly earning scenarios */}
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {[
                { label: "Light · 8d/mo", days: 8, tone: "bg-[#F5F7F1]" },
                { label: "Steady · 18d/mo", days: 18, tone: "bg-[#EAF5EB]" },
                { label: "Busy · 26d/mo", days: 26, tone: "bg-[#D9FF57]/45" },
              ].map((tier) => (
                <div
                  key={tier.label}
                  className={`rounded-2xl p-3 text-center ${tier.tone}`}
                >
                  <p className="text-[10px] font-bold text-[#526558]">
                    {tier.label}
                  </p>
                  <p className="mt-1 text-base font-black tabular-nums text-[#10251D] sm:text-lg">
                    ₹{(numericDaily * tier.days).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>

            {/* Optional hourly toggle */}
            <div className="mt-4 rounded-2xl border border-[#E6ECE1] bg-[#FBFBF9] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black text-[#14271E]">
                    Enable short hourly stays?
                  </p>
                  <p className="text-[11px] text-[#77857B]">
                    Great for shoppers, clinic visits, or quick errands.
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={enableHourly}
                  onClick={() => setEnableHourly((prev) => !prev)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    enableHourly ? "bg-[#17633A]" : "bg-[#CBD3C8]"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      enableHourly ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>

              {enableHourly && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E6ECE1] pt-3">
                  {HOURLY_PRESETS.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setHourlyPrice(String(rate))}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        Number(hourlyPrice) === rate
                          ? "bg-[#17633A] text-[#D9FF57]"
                          : "border border-[#DCE3D7] bg-white text-[#35483A]"
                      }`}
                    >
                      ₹{rate}/hr
                    </button>
                  ))}
                  <input
                    type="number"
                    min="1"
                    max="50000"
                    step="0.01"
                    value={hourlyPrice}
                    onChange={(e) => setHourlyPrice(e.target.value)}
                    aria-label="Custom hourly price"
                    className="w-24 rounded-full border border-[#DCE3D7] bg-white px-3 py-1.5 text-xs font-bold outline-none"
                  />
                </div>
              )}
            </div>
          </section>

          {/* DECK 4: Vibe Badges & Auto-Title Stamp */}
          <section
            id="deck-identity"
            className="scroll-mt-20 rounded-[28px] border border-[#DDE4D8] bg-white p-4 shadow-sm sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#789200]">
                  STUDIO 04 · PASS IDENTITY
                </p>
                <h2 className="mt-1 text-xl font-black text-[#14271E]">
                  Stamp highlights &amp; name
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCustomTitle("");
                  setTitleVariant((prev) => prev + 1);
                }}
                className="rounded-xl border border-[#DCE3D7] bg-[#F5F7F1] px-3 py-2 text-xs font-bold text-[#14271E] transition hover:bg-[#D9FF57]"
              >
                Shuffle Name ↻
              </button>
            </div>

            <div className="rounded-2xl bg-[#F5F7F1] px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#77857B]">
                Pass Title
              </p>
              <p className="mt-1 text-base font-black text-[#10251D]">
                {finalTitle}
              </p>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-bold text-[#35483A]">
                Tap perks to stamp onto your pass
              </p>
              <div className="flex flex-wrap gap-2">
                {VIBE_BADGES.map((badge) => {
                  const active = selectedBadges.includes(badge);
                  return (
                    <button
                      key={badge}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleBadge(badge)}
                      className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
                        active
                          ? "bg-[#10251D] text-[#D9FF57]"
                          : "border border-[#DCE3D7] bg-white text-[#4A5D50] hover:border-[#789200]"
                      }`}
                    >
                      {active ? "✓ " : "+ "}
                      {badge}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowCustomizeText((prev) => !prev)}
                className="text-xs font-bold text-[#315D40] underline-offset-4 hover:underline"
              >
                {showCustomizeText
                  ? "Hide custom text fields"
                  : "Want to write your own title or notes?"}
              </button>

              {showCustomizeText && (
                <div className="mt-3 space-y-3 rounded-2xl border border-[#E6ECE1] bg-[#FBFBF9] p-4">
                  <div>
                    <label className="text-xs font-bold text-[#35483A]">
                      Custom Title (optional)
                    </label>
                    <input
                      value={customTitle}
                      maxLength={100}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder={generatedTitle}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#35483A]">
                      Extra Notes for Drivers (optional)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={1000}
                      value={customDescription}
                      onChange={(e) => setCustomDescription(e.target.value)}
                      placeholder="Gate timing, turn-in tip, security details..."
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {errorMessage}
            </div>
          )}

          {message && (
            <div
              role="status"
              className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
            >
              {message}
            </div>
          )}
        </div>

        {/* RIGHT: Sticky Live Smart Parking Pass */}
        <aside id="pass-preview" className="scroll-mt-20 lg:sticky lg:top-6">
          <LiveParkingPass
            title={finalTitle}
            parkingType={parkingType}
            vehicleTypes={vehicleTypes}
            dailyPrice={dailyPrice}
            hourlyPrice={enableHourly ? hourlyPrice : ""}
            cityName={selectedCity?.name ?? ""}
            localityName={selectedLocality?.name ?? ""}
            latitude={latitude}
            longitude={longitude}
            badges={selectedBadges}
            checkpoints={checkpoints}
            readiness={readiness}
            submitting={submitting}
            submitted={submitted}
            canSubmit={canSubmit}
          />
        </aside>
      </div>
    </form>
  );
}
