
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { createListingSchema } from "@/lib/validations/listing";
import { computeApproximateLocation } from "@/lib/parking-utils";

export const instant = false;

export async function POST(request: NextRequest) {
  try {
    // 1. Verify that the user is logged in.
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in first." },
        { status: 401 }
      );
    }

    // 2. Read and validate the submitted parking details.
    const body: unknown = await request.json();
    const validation = createListingSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your parking details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    // 3. Verify that the selected city is active.
    const city = await prisma.city.findFirst({
      where: {
        id: data.cityId,
        isActive: true,
      },
    });

    if (!city) {
      return NextResponse.json(
        { success: false, message: "Selected city is unavailable." },
        { status: 400 }
      );
    }

    // 4. Verify locality only when one is provided.
    if (data.localityId) {
      const locality = await prisma.locality.findFirst({
        where: {
          id: data.localityId,
          cityId: data.cityId,
          isActive: true,
        },
      });

      if (!locality) {
        return NextResponse.json(
          { success: false, message: "Selected locality is invalid." },
          { status: 400 }
        );
      }
    }

    const approx = computeApproximateLocation(data.latitude, data.longitude);

    // 5. Create the parking listing.
    const listing = await prisma.parkingListing.create({
      data: {
        homeownerId: user.id,
        cityId: data.cityId,
        localityId: data.localityId || null,
        title: data.title,
        description: data.description || null,
        parkingType: data.parkingType,
        vehicleTypes: data.vehicleTypes,
        hourlyPrice: data.hourlyPrice ?? null,
        dailyPrice: data.dailyPrice,
        exactAddress: data.exactAddress,
        latitude: data.latitude,
        longitude: data.longitude,
        approximateLatitude: approx.approximateLatitude,
        approximateLongitude: approx.approximateLongitude,
        status: "PENDING",
      },
      select: {
        id: true,
        title: true,
        status: true,
        hourlyPrice: true,
        dailyPrice: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Parking listing submitted for admin approval.",
        listing,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create listing error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create parking listing. Please try again.",
      },
      { status: 500 }
    );
  }
}
