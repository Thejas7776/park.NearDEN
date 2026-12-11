/**
 * Shared pricing and privacy-location helpers for ParkNear listings and bookings.
 */

const EARTH_METERS_PER_DEGREE_LAT = 111320;

/**
 * Generates an approximate coordinate (~35m–55m away from exact position)
 * so nearby map pins protect homeowner privacy prior to booking confirmation.
 */
export function computeApproximateLocation(
  latitude: number,
  longitude: number,
  seed = `${latitude}:${longitude}`
): { approximateLatitude: number; approximateLongitude: number } {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }

  const angleRadians = ((Math.abs(hash) % 360) * Math.PI) / 180;
  const distanceMeters = 35 + (Math.abs(hash >> 4) % 21);

  const latOffset =
    (Math.sin(angleRadians) * distanceMeters) / EARTH_METERS_PER_DEGREE_LAT;
  const cosLat = Math.max(Math.cos((latitude * Math.PI) / 180), 0.000001);
  const lngOffset =
    (Math.cos(angleRadians) * distanceMeters) /
    (EARTH_METERS_PER_DEGREE_LAT * cosLat);

  return {
    approximateLatitude: Number((latitude + latOffset).toFixed(6)),
    approximateLongitude: Number((longitude + lngOffset).toFixed(6)),
  };
}

export type PriceCalculation = {
  totalPrice: number;
  durationHours: number;
  billedDays: number;
  rateMode: "hourly" | "daily";
};

/**
 * Computes booking price from start/end timestamps using hourly and/or daily rates.
 * Rounds up partial hours, and caps a single 24h period at the daily rate when available.
 */
export function calculateBookingPrice(
  startTime: Date,
  endTime: Date,
  hourlyPrice: number | null,
  dailyPrice: number | null
): PriceCalculation | null {
  const diffMs = endTime.getTime() - startTime.getTime();
  if (!Number.isFinite(diffMs) || diffMs <= 0) {
    return null;
  }

  const durationHours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
  const billedDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  if (hourlyPrice !== null && hourlyPrice > 0) {
    const hourlyTotal = Number((durationHours * hourlyPrice).toFixed(2));
    if (dailyPrice !== null && dailyPrice > 0) {
      const dailyTotal = Number((billedDays * dailyPrice).toFixed(2));
      if (dailyTotal <= hourlyTotal) {
        return {
          totalPrice: dailyTotal,
          durationHours,
          billedDays,
          rateMode: "daily",
        };
      }
    }
    return {
      totalPrice: hourlyTotal,
      durationHours,
      billedDays,
      rateMode: "hourly",
    };
  }

  if (dailyPrice !== null && dailyPrice > 0) {
    return {
      totalPrice: Number((billedDays * dailyPrice).toFixed(2)),
      durationHours,
      billedDays,
      rateMode: "daily",
    };
  }

  return null;
}
