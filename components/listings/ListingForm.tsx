
"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const LocationPickerMap = dynamic(
  () => import("./LocationPickerMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[350px] items-center justify-center rounded-2xl bg-[#EEF1E9] text-sm text-[#778078]">
        Loading map...
      </div>
    ),
  }
);

type City = {
  id: string;
  name: string;
  state: string;
};

const parkingOptions = [
  {
    value: "OPEN",
    title: "Open Parking",
    description: "Outdoor parking space",
    icon: "☀️",
  },
  {
    value: "COVERED",
    title: "Covered Parking",
    description: "Protected from weather",
    icon: "🏠",
  },
  {
    value: "GARAGE",
    title: "Private Garage",
    description: "Enclosed parking space",
    icon: "🚘",
  },
  {
    value: "PRIVATE_SLOT",
    title: "Private Slot",
    description: "Dedicated parking space",
    icon: "🅿️",
  },
];

const vehicleOptions = [
  { value: "Two Wheeler", icon: "🏍️", title: "Bike" },
  { value: "Car", icon: "🚗", title: "Car" },
  { value: "SUV", icon: "🚙", title: "SUV" },
  { value: "Van", icon: "🚐", title: "Van" },
];

export default function ListingForm() {
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [cities, setCities] = useState<City[]>([]);
  const [locationMessage, setLocationMessage] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    parkingType: "OPEN",
    vehicleTypes: [] as string[],
    hourlyPrice: "",
    dailyPrice: "",
    exactAddress: "",
    cityId: "",
    localityId: "",
    latitude: "",
    longitude: "",
  });

  // Load available cities.
  useEffect(() => {
    async function loadCities() {
      try {
        const response = await fetch("/api/locations");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Unable to load cities.");
        }

        const availableCities: City[] = data.cities ?? [];

        setCities(availableCities);

        const mysuru = availableCities.find(
          (city) => city.name.toLowerCase() === "mysuru"
        );

        const defaultCity = mysuru ?? availableCities[0];

        if (defaultCity) {
          setFormData((previous) => ({
            ...previous,
            cityId: defaultCity.id,
          }));
        }
      } catch {
        setError(
          "Unable to load available cities. Please refresh the page."
        );
      }
    }

    loadCities();
  }, []);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleVehicleChange(vehicle: string) {
    setFormData((previous) => ({
      ...previous,
      vehicleTypes: previous.vehicleTypes.includes(vehicle)
        ? previous.vehicleTypes.filter((item) => item !== vehicle)
        : [...previous.vehicleTypes, vehicle],
    }));
  }

  // Detect homeowner's current location.
  function detectLocation() {
    setLocationMessage("");
    setError("");

    if (!navigator.geolocation) {
      setLocationMessage(
        "Your browser does not support location detection."
      );
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((previous) => ({
          ...previous,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString(),
        }));

        setLocationMessage(
          "Your GPS location has been detected. You can adjust the pin on the map."
        );

        setLocationLoading(false);
      },
      (locationError) => {
        const messages: Record<string, string> = {
          "1": "Location permission denied. Allow location access in your browser.",
          "2": "Your location could not be determined. Try again.",
          "3": "Location request timed out. Please try again.",
        };

        setLocationMessage(
          messages[String(locationError.code)] ??
            "Unable to detect your location."
        );

        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }

  // Update coordinates when the map pin moves or the map is clicked.
  function handleMapLocationChange(
    latitude: number,
    longitude: number
  ) {
    setFormData((previous) => ({
      ...previous,
      latitude: latitude.toString(),
      longitude: longitude.toString(),
    }));

    setLocationMessage("Parking location updated successfully.");
  }

  // Submit parking listing.
  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          localityId: formData.localityId || undefined,
          hourlyPrice: formData.hourlyPrice
            ? Number(formData.hourlyPrice)
            : null,
          dailyPrice: Number(formData.dailyPrice),
          latitude: Number(formData.latitude),
          longitude: Number(formData.longitude),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to submit your listing.");
        return;
      }

      setMessage(data.message);

      setFormData({
        title: "",
        description: "",
        parkingType: "OPEN",
        vehicleTypes: [],
        hourlyPrice: "",
        dailyPrice: "",
        exactAddress: "",
        cityId:
          cities.find(
            (city) => city.name.toLowerCase() === "mysuru"
          )?.id ??
          cities[0]?.id ??
          "",
        localityId: "",
        latitude: "",
        longitude: "",
      });

      setLocationMessage("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#E4E7EC] bg-white px-4 py-3.5 text-sm text-[#17202B] outline-none transition focus:border-[#287D68] focus:ring-2 focus:ring-[#287D68]/10";

  const sectionClass =
    "rounded-3xl border border-[#E9ECEF] bg-white p-5 shadow-sm sm:p-7";

  const hasCoordinates =
    formData.latitude !== "" && formData.longitude !== "";

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      {/* Welcome section */}
      <div className="rounded-3xl bg-[#123D35] p-7 text-white sm:p-9">
        <p className="text-sm font-medium tracking-wide text-[#B9D9CB]">
          PARKNEAR · HOST YOUR SPACE
        </p>

        <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Your parking space
          <br />
          can help someone.
        </h2>

        <p className="mt-3 max-w-lg text-sm leading-6 text-[#D3E6DF]">
          Share your unused parking space with people looking for
          a safe, convenient place to park.
        </p>

        <div className="mt-6 flex flex-wrap gap-3 text-xs text-[#D3E6DF]">
          <span className="rounded-full bg-white/10 px-4 py-2">
            ✓ Easy listing
          </span>
          <span className="rounded-full bg-white/10 px-4 py-2">
            ✓ You control availability
          </span>
          <span className="rounded-full bg-white/10 px-4 py-2">
            ✓ Admin reviewed
          </span>
        </div>
      </div>

      {/* Step 1: Basic information */}
      <section className={sectionClass}>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#287D68]">
          Step 01
        </p>

        <h2 className="mt-2 text-xl font-bold text-[#17202B]">
          Tell us about your space
        </h2>

        <p className="mt-1 text-sm text-[#78818D]">
          Give your parking space a simple, attractive title.
        </p>

        <div className="mt-6">
          <label className="text-sm font-semibold text-[#303A46]">
            Parking title
          </label>

          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Example: Spacious covered car parking"
            className={inputClass}
            minLength={5}
            maxLength={100}
            required
          />
        </div>

        <div className="mt-5">
          <label className="text-sm font-semibold text-[#303A46]">
            Describe your space
            <span className="ml-2 font-normal text-[#929AA4]">
              (Optional)
            </span>
          </label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Tell drivers about security, accessibility or other useful details..."
            rows={3}
            maxLength={1000}
            className={inputClass}
          />
        </div>
      </section>

      {/* Step 2: Parking type */}
      <section className={sectionClass}>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#287D68]">
          Step 02
        </p>

        <h2 className="mt-2 text-xl font-bold text-[#17202B]">
          What type of parking do you have?
        </h2>

        <p className="mt-1 text-sm text-[#78818D]">
          Choose the option that best describes your space.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {parkingOptions.map((option) => {
            const selected =
              formData.parkingType === option.value;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  setFormData((previous) => ({
                    ...previous,
                    parkingType: option.value,
                  }))
                }
                className={`rounded-2xl border p-5 text-left transition ${
                  selected
                    ? "border-[#287D68] bg-[#EFF8F3] ring-2 ring-[#287D68]/15"
                    : "border-[#E9ECEF] bg-white hover:border-[#A7C7B9]"
                }`}
              >
                <span className="text-3xl">
                  {option.icon}
                </span>

                <p className="mt-3 font-semibold text-[#17202B]">
                  {option.title}
                </p>

                <p className="mt-1 text-xs text-[#78818D]">
                  {option.description}
                </p>

                <p
                  className={`mt-3 text-xs font-semibold ${
                    selected
                      ? "text-[#287D68]"
                      : "text-[#A0A6AE]"
                  }`}
                >
                  {selected ? "✓ Selected" : "Tap to select"}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 3: Vehicle types */}
      <section className={sectionClass}>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#287D68]">
          Step 03
        </p>

        <h2 className="mt-2 text-xl font-bold text-[#17202B]">
          Which vehicles can park here?
        </h2>

        <p className="mt-1 text-sm text-[#78818D]">
          Select all suitable vehicle types.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {vehicleOptions.map((vehicle) => {
            const selected =
              formData.vehicleTypes.includes(vehicle.value);

            return (
              <button
                key={vehicle.value}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  handleVehicleChange(vehicle.value)
                }
                className={`rounded-2xl border p-4 transition ${
                  selected
                    ? "border-[#287D68] bg-[#EFF8F3] text-[#287D68]"
                    : "border-[#E9ECEF] bg-white text-[#303A46] hover:border-[#A7C7B9]"
                }`}
              >
                <span className="text-3xl">
                  {vehicle.icon}
                </span>

                <p className="mt-3 text-sm font-semibold">
                  {vehicle.title}
                </p>

                <p className="mt-1 text-xs">
                  {selected ? "✓ Selected" : "Select"}
                </p>
              </button>
            );
          })}
        </div>

        {formData.vehicleTypes.length === 0 && (
          <p className="mt-3 text-xs text-[#929AA4]">
            Select at least one vehicle type.
          </p>
        )}
      </section>

      {/* Step 4: Location */}
      <section className={sectionClass}>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#287D68]">
          Step 04
        </p>

        <h2 className="mt-2 text-xl font-bold text-[#17202B]">
          Where is your parking space?
        </h2>

        <p className="mt-1 text-sm text-[#78818D]">
          Detect your GPS location or select the parking position
          directly on the map.
        </p>

        {/* City selection */}
        <div className="mt-6">
          <label className="text-sm font-semibold text-[#303A46]">
            City
          </label>

          <select
            name="cityId"
            value={formData.cityId}
            onChange={handleChange}
            className={inputClass}
            required
          >
            <option value="">Select city</option>

            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}, {city.state}
              </option>
            ))}
          </select>

          {cities.length === 0 && (
            <p className="mt-2 text-xs text-[#929AA4]">
              Loading available cities...
            </p>
          )}
        </div>

        {/* GPS detection */}
        <div className="mt-6 rounded-2xl border border-[#DCEBE3] bg-[#F3F9F5] p-5">
          <div className="flex items-start gap-3">
            <span className="text-2xl">📍</span>

            <div className="flex-1">
              <h3 className="font-semibold text-[#173F34]">
                Detect your location
              </h3>

              <p className="mt-1 text-xs leading-5 text-[#6F8178]">
                Allow browser location access to capture your
                parking coordinates.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={detectLocation}
            disabled={locationLoading}
            className="mt-4 w-full rounded-xl bg-[#287D68] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1D6554] disabled:opacity-60"
          >
            {locationLoading
              ? "Detecting your location..."
              : "◎ Use My Current Location"}
          </button>

          {locationMessage && (
            <p
              role="status"
              className="mt-3 text-xs text-[#287D68]"
            >
              {locationMessage}
            </p>
          )}

          {hasCoordinates && (
            <p className="mt-3 text-xs text-[#536B5E]">
              ✓ Coordinates captured successfully.
            </p>
          )}
        </div>

        {/* Interactive map */}
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-[#303A46]">
            Adjust your parking location
          </h3>

          <p className="mt-1 text-xs leading-5 text-[#929AA4]">
            Tap anywhere on the map or drag the parking pin
            to select the exact parking entrance.
          </p>

          <div className="mt-4">
            <LocationPickerMap
              latitude={
                formData.latitude === ""
                  ? null
                  : Number(formData.latitude)
              }
              longitude={
                formData.longitude === ""
                  ? null
                  : Number(formData.longitude)
              }
              onLocationChange={handleMapLocationChange}
            />
          </div>

          {hasCoordinates && (
            <div className="mt-3 rounded-xl bg-[#F3F9F5] p-4">
              <p className="text-xs font-semibold text-[#287D68]">
                Selected parking coordinates
              </p>

              <p className="mt-2 text-xs text-[#536B5E]">
                Latitude: {Number(formData.latitude).toFixed(6)}
              </p>

              <p className="mt-1 text-xs text-[#536B5E]">
                Longitude: {Number(formData.longitude).toFixed(6)}
              </p>
            </div>
          )}
        </div>

        {/* Exact address */}
        <div className="mt-6">
          <label className="text-sm font-semibold text-[#303A46]">
            Complete parking address
          </label>

          <textarea
            name="exactAddress"
            value={formData.exactAddress}
            onChange={handleChange}
            placeholder="Enter house number, street, area and nearby landmark..."
            rows={3}
            className={inputClass}
            required
          />

          <p className="mt-2 text-xs text-[#929AA4]">
            Your exact address will not be shown publicly before
            booking confirmation.
          </p>
        </div>
      </section>

      {/* Step 5: Pricing */}
      <section className={sectionClass}>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#287D68]">
          Step 05
        </p>

        <h2 className="mt-2 text-xl font-bold text-[#17202B]">
          Set your parking rates
        </h2>

        <p className="mt-1 text-sm text-[#78818D]">
          Set your daily rate and optionally an hourly rate for short stays.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-[#303A46]">
              Daily price
            </label>

            <div className="mt-2 flex items-center rounded-xl border border-[#E4E7EC] bg-white px-4 focus-within:border-[#287D68] focus-within:ring-2 focus-within:ring-[#287D68]/10">
              <span className="text-lg font-semibold text-[#287D68]">
                ₹
              </span>

              <input
                type="number"
                name="dailyPrice"
                value={formData.dailyPrice}
                onChange={handleChange}
                placeholder="150"
                min="1"
                max="100000"
                className="w-full bg-transparent px-3 py-4 text-lg font-semibold text-[#17202B] outline-none"
                required
              />

              <span className="text-sm text-[#929AA4]">
                / day
              </span>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-[#303A46]">
              Hourly price
              <span className="ml-2 font-normal text-[#929AA4]">
                (Optional)
              </span>
            </label>

            <div className="mt-2 flex items-center rounded-xl border border-[#E4E7EC] bg-white px-4 focus-within:border-[#287D68] focus-within:ring-2 focus-within:ring-[#287D68]/10">
              <span className="text-lg font-semibold text-[#287D68]">
                ₹
              </span>

              <input
                type="number"
                name="hourlyPrice"
                value={formData.hourlyPrice}
                onChange={handleChange}
                placeholder="30"
                min="1"
                max="50000"
                className="w-full bg-transparent px-3 py-4 text-lg font-semibold text-[#17202B] outline-none"
              />

              <span className="text-sm text-[#929AA4]">
                / hr
              </span>
            </div>
          </div>
        </div>

        {formData.dailyPrice &&
          Number(formData.dailyPrice) > 0 && (
            <div className="mt-4 rounded-xl bg-[#F3F9F5] p-4">
              <p className="text-xs text-[#78818D]">
                Your selected daily price
              </p>

              <p className="mt-1 text-2xl font-bold text-[#287D68]">
                ₹
                {Number(formData.dailyPrice).toLocaleString("en-IN")}

                <span className="ml-1 text-sm font-normal text-[#78818D]">
                  / day
                </span>
              </p>
            </div>
          )}
      </section>

      {/* Errors */}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* Success */}
      {message && (
        <p
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {message}
        </p>
      )}

      {/* Submit */}
      <div className="rounded-3xl border border-[#E9ECEF] bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-lg font-bold text-[#17202B]">
          Ready to list your space?
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#78818D]">
          Check your details before submitting. Your listing will
          be reviewed by our admin team before becoming visible to drivers.
        </p>

        <button
          type="submit"
          disabled={
            loading ||
            cities.length === 0 ||
            !formData.cityId ||
            !formData.latitude ||
            !formData.longitude
          }
          className="mt-6 w-full rounded-xl bg-[#123D35] px-6 py-4 font-semibold text-white transition hover:bg-[#1D6554] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? "Submitting your space..."
            : "Submit My Parking Space →"}
        </button>
      </div>
    </form>
  );
}
