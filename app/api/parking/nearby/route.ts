
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeApproximateLocation } from "@/lib/parking-utils";


function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const earthRadius = 6371000;

  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(lat2 - lat1);
  const longitudeDifference = toRadians(lon2 - lon1);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(longitudeDifference / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
}

export async function GET(request: NextRequest) {
  
    const searchParams = request.nextUrl.searchParams;
try {
    const latitude = Number(searchParams.get("latitude"));
    const longitude = Number(searchParams.get("longitude"));
    const radius = Number(searchParams.get("radius") ?? 200);
    const parkingType = searchParams.get("parkingType") || undefined;
    const vehicleType = searchParams.get("vehicleType") || undefined;
    const maxDailyPriceParam = searchParams.get("maxDailyPrice");
    const maxDailyPrice =
      maxDailyPriceParam !== null && maxDailyPriceParam !== ""
        ? Number(maxDailyPriceParam)
        : undefined;

    // Validate coordinates.
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return NextResponse.json(
        { error: "Please provide valid latitude and longitude." },
        { status: 400 }
      );
    }

    // Allow 10-metre increments from 10 metres to 2 kilometres.
    if (
      !Number.isInteger(radius) ||
      radius < 10 ||
      radius > 2000 ||
      radius % 10 !== 0
    ) {
      return NextResponse.json(
        {
          error:
            "Search radius must be between 10 and 2000 metres in increments of 10.",
        },
        { status: 400 }
      );
    }

    const validParkingTypes = ["OPEN", "COVERED", "GARAGE", "PRIVATE_SLOT"];
    if (parkingType && !validParkingTypes.includes(parkingType)) {
      return NextResponse.json(
        { error: "Invalid parking type filter." },
        { status: 400 }
      );
    }

    if (
      maxDailyPrice !== undefined &&
      (!Number.isFinite(maxDailyPrice) || maxDailyPrice <= 0)
    ) {
      return NextResponse.json(
        { error: "Max daily price filter must be a positive number." },
        { status: 400 }
      );
    }

    // Calculate a bounding box to reduce database candidates.
    const latitudeDifference = radius / 111320;

    const longitudeDifference =
      radius /
      (111320 *
        Math.max(
          Math.cos((latitude * Math.PI) / 180),
          0.000001
        ));

    const listings = await prisma.parkingListing.findMany({
      where: {
        status: "APPROVED",
        ...(parkingType
          ? {
              parkingType: parkingType as
                | "OPEN"
                | "COVERED"
                | "GARAGE"
                | "PRIVATE_SLOT",
            }
          : {}),
        ...(vehicleType
          ? { vehicleTypes: { has: vehicleType } }
          : {}),
        ...(maxDailyPrice !== undefined
          ? { dailyPrice: { lte: maxDailyPrice } }
          : {}),
        latitude: {
          gte: latitude - latitudeDifference,
          lte: latitude + latitudeDifference,
        },
        longitude: {
          gte: longitude - longitudeDifference,
          lte: longitude + longitudeDifference,
        },
      },
      select: {
        id: true,
        title: true,
        description: true,
        parkingType: true,
        vehicleTypes: true,
        hourlyPrice: true,
        dailyPrice: true,
        latitude: true,
        longitude: true,
        approximateLatitude: true,
        approximateLongitude: true,
        locality: {
          select: {
            name: true,
          },
        },
        city: {
          select: {
            name: true,
          },
        },
        images: {
          select: {
            imageUrl: true,
            displayOrder: true,
          },
          orderBy: {
            displayOrder: "asc",
          },
        },
      },
    });

    const nearbyListings = listings
      .map((listing) => {
        const distance = calculateDistance(
          latitude,
          longitude,
          listing.latitude,
          listing.longitude
        );

        const approxLocation =
          listing.approximateLatitude !== null &&
          listing.approximateLongitude !== null
            ? {
                latitude: listing.approximateLatitude,
                longitude: listing.approximateLongitude,
              }
            : (() => {
                const approx = computeApproximateLocation(
                  listing.latitude,
                  listing.longitude,
                  listing.id
                );
                return {
                  latitude: approx.approximateLatitude,
                  longitude: approx.approximateLongitude,
                };
              })();

        return {
          actualDistance: distance,
          item: {
            id: listing.id,
            title: listing.title,
            description: listing.description,
            parkingType: listing.parkingType,
            vehicleTypes: listing.vehicleTypes,
            hourlyPrice:
              listing.hourlyPrice !== null
                ? Number(listing.hourlyPrice)
                : null,
            dailyPrice:
              listing.dailyPrice !== null
                ? Number(listing.dailyPrice)
                : null,
            distanceMeters: Math.round(distance),
            location: approxLocation,
            locality: listing.locality?.name ?? null,
            city: listing.city.name,
            images: listing.images,
          },
        };
      })
      .filter((entry) => entry.actualDistance <= radius)
      .sort((a, b) => a.actualDistance - b.actualDistance)
      .map((entry) => entry.item);

    return NextResponse.json({
      success: true,
      radius,
      count: nearbyListings.length,
      listings: nearbyListings,
    });
  } catch (error) {
    console.error("Nearby parking search error:", error);

    return NextResponse.json(
      { error: "Unable to search for nearby parking spaces." },
      { status: 500 }
    );
  }
}
