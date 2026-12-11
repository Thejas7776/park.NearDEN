
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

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

const initialForm = {
  title: '',
  description: '',
  parkingType: 'OPEN',
  vehicleTypes: [] as string[],
  dailyPrice: '',
  exactAddress: '',
  cityId: '',
  localityId: '',
  latitude: '',
  longitude: '',
};

const vehicleOptions = ['BIKE', 'CAR', 'SUV', 'OTHER'];

const parkingTypes = [
  { value: 'OPEN', label: 'Open Parking' },
  { value: 'COVERED', label: 'Covered Parking' },
  { value: 'GARAGE', label: 'Garage' },
  { value: 'PRIVATE_SLOT', label: 'Private Parking Slot' },
];

export default function ListingForm() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [cities, setCities] = useState<City[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [message, setMessage] = useState('');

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
    async function loadLocations() {
      try {
        const response = await fetch('/api/locations');
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to load locations.');
        }

        setCities(result.cities ?? []);
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : 'Unable to load locations.'
        );
      } finally {
        setLoadingLocations(false);
      }
    }

    loadLocations();
  }, []);

  const selectedCity = cities.find(
    (city) => city.id === form.cityId
  );

  function updateField(
    field: keyof typeof initialForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: [],
    }));
  }

  function toggleVehicle(vehicle: string) {
    setForm((previous) => ({
      ...previous,
      vehicleTypes: previous.vehicleTypes.includes(vehicle)
        ? previous.vehicleTypes.filter((item) => item !== vehicle)
        : [...previous.vehicleTypes, vehicle],
    }));

    setErrors((previous) => ({
      ...previous,
      vehicleTypes: [],
    }));
  }

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      setMessage('Your browser does not support location access.');
      return;
    }

    setGettingLocation(true);
    setMessage('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((previous) => ({
          ...previous,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString(),
        }));

        setGettingLocation(false);
        setMessage('Coordinates captured successfully.');
      },
      (error) => {
        setGettingLocation(false);

        if (error.code === error.PERMISSION_DENIED) {
          setMessage('Location permission was denied. Please allow access.');
        } else {
          setMessage('Unable to get your location. Please try again.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setSubmitting(true);
    setMessage('');
    setErrors({});

    try {
      const response = await fetch('/api/listings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...form,
          localityId: form.localityId || undefined,
          hourlyPrice: formData.hourlyPrice
            ? Number(formData.hourlyPrice)
            : null,
          dailyPrice: Number(form.dailyPrice),
          latitude: Number(form.latitude),
          longitude: Number(form.longitude),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.errors) {
          setErrors(result.errors);
        }

        throw new Error(
          result.message || 'Unable to submit your parking listing.'
        );
      }

      setMessage(
        'Your parking space has been submitted for admin approval!'
      );

      setTimeout(() => {
        router.push('/dashboard/listings');
        router.refresh();
      }, 1200);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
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
      setSubmitting(false);
    }
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100';

  const labelClass = 'text-sm font-semibold text-gray-800';

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8"
    >
      <div>
        <h2 className="text-xl font-bold text-gray-900">
          Parking Space Details
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Tell drivers about the parking space you want to list.
        </p>
      </div>

      {/* Parking title */}
      <div>
        <label className={labelClass}>
          Parking Title *
        </label>
        <input
          required
          minLength={5}
          maxLength={100}
          value={form.title}
          onChange={(e) => updateField('title', e.target.value)}
          placeholder="Example: Secure covered parking near Hebbal"
          className={inputClass}
        />
        {errors.title?.map((error) => (
          <p key={error} className="mt-1 text-sm text-red-600">
            {error}
          </p>
        ))}
      </div>

      {/* Description */}
      <div>
        <label className={labelClass}>
          Description
          <span className="ml-2 font-normal text-gray-400">
            (Optional)
          </span>
        </label>
        <textarea
          rows={4}
          maxLength={1000}
          value={form.description}
          onChange={(e) =>
            updateField('description', e.target.value)
          }
          placeholder="Describe your parking space, security, entrance, and other useful details..."
          className={inputClass}
        />
        <p className="mt-1 text-right text-xs text-gray-400">
          {form.description.length}/1000
        </p>
        {errors.description?.map((error) => (
          <p key={error} className="mt-1 text-sm text-red-600">
            {error}
          </p>
        ))}
      </div>

      {/* Parking type */}
      <div>
        <label className={labelClass}>
          Parking Type *
        </label>
        <select
          required
          value={form.parkingType}
          onChange={(e) =>
            updateField('parkingType', e.target.value)
          }
          className={inputClass}
        >
          {parkingTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      {/* Vehicle types */}
      <div>
        <label className={labelClass}>
          Which vehicles can park here? *
        </label>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {vehicleOptions.map((vehicle) => {
            const selected = form.vehicleTypes.includes(vehicle);

            return (
              <button
                key={vehicle}
                type="button"
                onClick={() => toggleVehicle(vehicle)}
                className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${selected
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-emerald-300'
                  }`}
              >
                {selected ? '✓ ' : ''}
                {vehicle === 'BIKE'
                  ? 'Bike'
                  : vehicle === 'CAR'
                    ? 'Car'
                    : vehicle === 'SUV'
                      ? 'SUV'
                      : 'Other'}
              </button>
            );
          })}
        </div>
        {errors.vehicleTypes?.map((error) => (
          <p key={error} className="mt-1 text-sm text-red-600">
            {error}
          </p>
        ))}
      </div>

      {/* Daily price */}
      <div>
        <label className={labelClass}>
          Daily Parking Price (₹) *
        </label>
        <input
          required
          type="number"
          min="1"
          max="100000"
          step="0.01"
          value={form.dailyPrice}
          onChange={(e) =>
            updateField('dailyPrice', e.target.value)
          }
          placeholder="Example: 100"
          className={inputClass}
        />
        {errors.dailyPrice?.map((error) => (
          <p key={error} className="mt-1 text-sm text-red-600">
            {error}
          </p>
        ))}
      </div>

      {/* City */}
      <div>
        <label className={labelClass}>
          City *
        </label>
        <select
          required
          disabled={loadingLocations}
          value={form.cityId}
          onChange={(e) => {
            setForm((previous) => ({
              ...previous,
              cityId: e.target.value,
              localityId: '',
            }));
            setErrors((previous) => ({
              ...previous,
              cityId: [],
              localityId: [],
            }));
          }}
          className={inputClass}
        >
          <option value="">
            {loadingLocations ? 'Loading cities...' : 'Select your city'}
          </option>
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}, {city.state}
            </option>
          ))}
        </select>
        {errors.cityId?.map((error) => (
          <p key={error} className="mt-1 text-sm text-red-600">
            {error}
          </p>
        ))}
      </div>

      {/* Locality */}
      <div>
        <label className={labelClass}>
          Locality
          <span className="ml-2 font-normal text-gray-400">
            (Optional)
          </span>
        </label>
        <select
          disabled={!selectedCity}
          value={form.localityId}
          onChange={(e) =>
            updateField('localityId', e.target.value)
          }
          className={inputClass}
        >
          <option value="">Select locality</option>
          {selectedCity?.localities.map((locality) => (
            <option key={locality.id} value={locality.id}>
              {locality.name}
              {locality.isPriority ? ' ★' : ''}
            </option>
          ))}
        </select>
        {errors.localityId?.map((error) => (
          <p key={error} className="mt-1 text-sm text-red-600">
            {error}
          </p>
        ))}
      </div>

      {/* Exact address */}
      <div>
        <label className={labelClass}>
          Complete Parking Address *
        </label>
        <textarea
          required
          minLength={10}
          maxLength={300}
          rows={3}
          value={form.exactAddress}
          onChange={(e) =>
            updateField('exactAddress', e.target.value)
          }
          placeholder="Enter the complete address of your parking space..."
          className={inputClass}
        />
        {errors.exactAddress?.map((error) => (
          <p key={error} className="mt-1 text-sm text-red-600">
            {error}
          </p>
        ))}
      </div>

      {/* Step 5: Pricing */}
      <section className={sectionClass}>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#287D68]">
          Step 05
        </p>

        <h2 className="mt-2 text-xl font-bold text-[#17202B]">
          Set your daily price
        </h2>

        <p className="mt-1 text-sm text-[#78818D]">
          Choose how much you want to charge per day.
        </p>

        <div className="mt-6">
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

        <p className="mt-3 text-xs text-gray-500">
          Your browser may ask for permission to access your location.
        </p>
      </div>

      {/* Response message */}
      {message && (
        <div
          role="status"
          className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700"
        >
          {message}
        </div>
      )}

      {/* Submit */}
      <div className="border-t border-gray-100 pt-6">
        <button
          type="submit"
          disabled={submitting || loadingLocations}
          className="w-full rounded-xl bg-emerald-700 px-6 py-4 font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? 'Submitting your parking space...'
            : 'Submit Parking Space for Approval'}
        </button>

        <p className="mt-3 text-center text-xs text-gray-400">
          Your listing will be reviewed by an admin before appearing
          in parking searches.
        </p>
      </div>
    </form>
  );
}
