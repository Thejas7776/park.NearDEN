'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';

const LocationPickerMap = dynamic(() => import('./LocationPickerMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] items-center justify-center rounded-2xl bg-[#EEF1E9] text-sm text-[#778078]">
      Loading map...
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

const initialForm = {
  title: '',
  description: '',
  parkingType: 'OPEN',
  vehicleTypes: [] as string[],
  hourlyPrice: '',
  dailyPrice: '',
  exactAddress: '',
  cityId: '',
  localityId: '',
  latitude: '',
  longitude: '',
};

const vehicleOptions = [
  { value: 'Two Wheeler', label: 'Bike' },
  { value: 'Car', label: 'Car' },
  { value: 'SUV', label: 'SUV' },
  { value: 'Van', label: 'Van' },
];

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
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadLocations() {
      try {
        const response = await fetch('/api/locations');
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to load locations.');
        }

        const availableCities: City[] = result.cities ?? [];
        setCities(availableCities);

        const mysuru = availableCities.find(
          (city) => city.name.toLowerCase() === 'mysuru'
        );
        const defaultCity = mysuru ?? availableCities[0];
        if (defaultCity) {
          setForm((prev) => ({ ...prev, cityId: defaultCity.id }));
        }
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : 'Unable to load locations.'
        );
      } finally {
        setLoadingLocations(false);
      }
    }

    loadLocations();
  }, []);

  const selectedCity = cities.find((city) => city.id === form.cityId);

  function updateField(field: keyof typeof initialForm, value: string) {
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
      setErrorMessage('Your browser does not support location access.');
      return;
    }

    setGettingLocation(true);
    setErrorMessage('');
    setMessage('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((previous) => ({
          ...previous,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString(),
        }));

        setGettingLocation(false);
        setMessage('Coordinates captured successfully. You can fine-tune the pin on the map.');
      },
      (error) => {
        setGettingLocation(false);

        if (error.code === error.PERMISSION_DENIED) {
          setErrorMessage('Location permission was denied. Please allow access.');
        } else {
          setErrorMessage('Unable to get your location. Please try again.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }

  function handleMapLocationChange(latitude: number, longitude: number) {
    setForm((previous) => ({
      ...previous,
      latitude: latitude.toString(),
      longitude: longitude.toString(),
    }));
    setMessage('Parking pin updated on map.');
    setErrorMessage('');
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setSubmitting(true);
    setMessage('');
    setErrorMessage('');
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
          hourlyPrice: form.hourlyPrice ? Number(form.hourlyPrice) : null,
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

      setMessage('Your parking space has been submitted for admin approval!');

      setTimeout(() => {
        router.push('/dashboard/listings');
        router.refresh();
      }, 1200);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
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
      className="mt-8 space-y-8 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8"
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
        <label className={labelClass}>Parking Title *</label>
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
          <span className="ml-2 font-normal text-gray-400">(Optional)</span>
        </label>
        <textarea
          rows={4}
          maxLength={1000}
          value={form.description}
          onChange={(e) => updateField('description', e.target.value)}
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
        <label className={labelClass}>Parking Type *</label>
        <select
          required
          value={form.parkingType}
          onChange={(e) => updateField('parkingType', e.target.value)}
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
        <label className={labelClass}>Which vehicles can park here? *</label>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {vehicleOptions.map((vehicle) => {
            const selected = form.vehicleTypes.includes(vehicle.value);

            return (
              <button
                key={vehicle.value}
                type="button"
                onClick={() => toggleVehicle(vehicle.value)}
                className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${
                  selected
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-emerald-300'
                }`}
              >
                {selected ? '✓ ' : ''}
                {vehicle.label}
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

      {/* Pricing */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Daily Parking Price (₹) *</label>
          <input
            required
            type="number"
            min="1"
            max="100000"
            step="0.01"
            value={form.dailyPrice}
            onChange={(e) => updateField('dailyPrice', e.target.value)}
            placeholder="Example: 150"
            className={inputClass}
          />
          {errors.dailyPrice?.map((error) => (
            <p key={error} className="mt-1 text-sm text-red-600">
              {error}
            </p>
          ))}
        </div>

        <div>
          <label className={labelClass}>
            Hourly Price (₹)
            <span className="ml-2 font-normal text-gray-400">(Optional)</span>
          </label>
          <input
            type="number"
            min="1"
            max="50000"
            step="0.01"
            value={form.hourlyPrice}
            onChange={(e) => updateField('hourlyPrice', e.target.value)}
            placeholder="Example: 30"
            className={inputClass}
          />
          {errors.hourlyPrice?.map((error) => (
            <p key={error} className="mt-1 text-sm text-red-600">
              {error}
            </p>
          ))}
        </div>
      </div>

      {/* City */}
      <div>
        <label className={labelClass}>City *</label>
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
          <span className="ml-2 font-normal text-gray-400">(Optional)</span>
        </label>
        <select
          disabled={!selectedCity}
          value={form.localityId}
          onChange={(e) => updateField('localityId', e.target.value)}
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

      {/* Location Capture & Map Picker */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className={labelClass}>Pin Parking Location *</label>
          <button
            type="button"
            onClick={getCurrentLocation}
            disabled={gettingLocation}
            className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
          >
            {gettingLocation ? 'Detecting GPS...' : '◎ Use Current Location'}
          </button>
        </div>

        <p className="mt-1 text-xs text-gray-500">
          Click on the map or drag the pin to mark your parking entrance.
        </p>

        <div className="mt-3">
          <LocationPickerMap
            latitude={form.latitude ? Number(form.latitude) : null}
            longitude={form.longitude ? Number(form.longitude) : null}
            onLocationChange={handleMapLocationChange}
          />
        </div>

        {form.latitude && form.longitude && (
          <p className="mt-2 text-xs font-medium text-emerald-700">
            ✓ Selected coordinates: {Number(form.latitude).toFixed(6)},{' '}
            {Number(form.longitude).toFixed(6)}
          </p>
        )}
      </div>

      {/* Exact address */}
      <div>
        <label className={labelClass}>Complete Parking Address *</label>
        <textarea
          required
          minLength={10}
          maxLength={300}
          rows={3}
          value={form.exactAddress}
          onChange={(e) => updateField('exactAddress', e.target.value)}
          placeholder="Enter house number, street, area and nearby landmark..."
          className={inputClass}
        />
        <p className="mt-1 text-xs text-gray-400">
          Your exact address stays private until a booking is confirmed.
        </p>
        {errors.exactAddress?.map((error) => (
          <p key={error} className="mt-1 text-sm text-red-600">
            {error}
          </p>
        ))}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {message}
        </div>
      )}

      {/* Submit */}
      <div className="border-t border-gray-100 pt-6">
        <button
          type="submit"
          disabled={
            submitting ||
            loadingLocations ||
            !form.cityId ||
            !form.latitude ||
            !form.longitude
          }
          className="w-full rounded-xl bg-emerald-700 px-6 py-4 font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? 'Submitting your parking space...'
            : 'Submit Parking Space for Approval'}
        </button>

        <p className="mt-3 text-center text-xs text-gray-400">
          Your listing will be reviewed by an admin before appearing in parking
          searches.
        </p>
      </div>
    </form>
  );
}
