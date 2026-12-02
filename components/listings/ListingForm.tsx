"use client";

import { useState } from "react";

export default function ListingForm() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    parkingType: "OPEN",
    vehicleTypes: [] as string[],
    dailyPrice: "",
    exactAddress: "",
    cityId: "",
    localityId: "",
    latitude: "",
    longitude: "",
  });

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

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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
        dailyPrice: "",
        exactAddress: "",
        cityId: "",
        localityId: "",
        latitude: "",
        longitude: "",
      });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-[#DCE0E4] bg-white px-4 py-3 text-sm text-[#15191F] outline-none focus:border-[#15191F]";

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      <section className="rounded-xl border border-[#DCE0E4] bg-white p-6">
        <h2 className="text-xl font-semibold text-[#15191F]">
          Basic Information
        </h2>

        <div className="mt-5">
          <label className="text-sm font-medium text-[#303740]">
            Parking Title
          </label>
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Example: Spacious covered car parking"
            className={inputClass}
            required
          />
        </div>

        <div className="mt-5">
          <label className="text-sm font-medium text-[#303740]">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your parking space..."
            rows={4}
            className={inputClass}
          />
        </div>
      </section>

      <section className="rounded-xl border border-[#DCE0E4] bg-white p-6">
        <h2 className="text-xl font-semibold text-[#15191F]">
          Parking Details
        </h2>

        <div className="mt-5">
          <label className="text-sm font-medium text-[#303740]">
            Parking Type
          </label>
          <select
            name="parkingType"
            value={formData.parkingType}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="OPEN">Open Parking</option>
            <option value="COVERED">Covered Parking</option>
            <option value="GARAGE">Garage</option>
            <option value="PRIVATE_SLOT">Private Parking Slot</option>
          </select>
        </div>

        <div className="mt-5">
          <p className="text-sm font-medium text-[#303740]">
            Suitable Vehicles
          </p>

          <div className="mt-3 flex flex-wrap gap-4">
            {["Two Wheeler", "Car", "SUV", "Van"].map((vehicle) => (
              <label key={vehicle} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={formData.vehicleTypes.includes(vehicle)}
                  onChange={() => handleVehicleChange(vehicle)}
                />
                {vehicle}
              </label>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <label className="text-sm font-medium text-[#303740]">
            Daily Price (₹)
          </label>
          <input
            type="number"
            name="dailyPrice"
            value={formData.dailyPrice}
            onChange={handleChange}
            placeholder="Example: 150"
            min="1"
            className={inputClass}
            required
          />
        </div>
      </section>

      <section className="rounded-xl border border-[#DCE0E4] bg-white p-6">
        <h2 className="text-xl font-semibold text-[#15191F]">
          Parking Location
        </h2>

        <div className="mt-5">
          <label className="text-sm font-medium text-[#303740]">
            City ID
          </label>
          <input
            name="cityId"
            value={formData.cityId}
            onChange={handleChange}
            placeholder="City ID"
            className={inputClass}
            required
          />
        </div>

        <div className="mt-5">
          <label className="text-sm font-medium text-[#303740]">
            Locality ID
          </label>
          <input
            name="localityId"
            value={formData.localityId}
            onChange={handleChange}
            placeholder="Locality ID"
            className={inputClass}
            required
          />
        </div>

        <div className="mt-5">
          <label className="text-sm font-medium text-[#303740]">
            Complete Address
          </label>
          <textarea
            name="exactAddress"
            value={formData.exactAddress}
            onChange={handleChange}
            placeholder="Enter your complete parking address"
            rows={3}
            className={inputClass}
            required
          />
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-[#303740]">
              Latitude
            </label>
            <input
              type="number"
              step="any"
              name="latitude"
              value={formData.latitude}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#303740]">
              Longitude
            </label>
            <input
              type="number"
              step="any"
              name="longitude"
              value={formData.longitude}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>
        </div>
      </section>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="text-sm text-green-700">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#15191F] px-6 py-4 font-semibold text-white transition hover:bg-[#303740] disabled:opacity-60"
      >
        {loading ? "Submitting..." : "Submit Parking Listing"}
      </button>
    </form>
  );
}