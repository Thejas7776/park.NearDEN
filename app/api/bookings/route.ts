import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { createBookingSchema } from "@/lib/validations/booking";
import { calculateBookingPrice } from "@/lib/parking-utils";

export const instant = false;

const MAX_BOOKING_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in first." },
        { status: 401 }
      );
    }

    const [driverBookingsRaw, incomingRequestsRaw] = await Promise.all([
      prisma.booking.findMany({
        where: { driverId: user.id },
        include: {
          listing: {
            select: {
              id: true,
              title: true,
              parkingType: true,
              exactAddress: true,
              city: { select: { name: true } },
              locality: { select: { name: true } },
              homeowner: {
                select: {
                  fullName: true,
                  phone: true,
                },
              },
            },
          },
          statusHistory: {
            orderBy: { createdAt: "asc" },
            select: {
              id: true,
              previousStatus: true,
              newStatus: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.booking.findMany({
        where: {
          listing: { homeownerId: user.id },
        },
        include: {
          listing: {
            select: {
              id: true,
              title: true,
              parkingType: true,
              city: { select: { name: true } },
              locality: { select: { name: true } },
            },
          },
          driver: {
            select: {
              fullName: true,
              phone: true,
              email: true,
            },
          },
          statusHistory: {
            orderBy: { createdAt: "asc" },
            select: {
              id: true,
              previousStatus: true,
              newStatus: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const driverBookings = driverBookingsRaw.map((booking) => {
      const isConfirmedOrDone =
        booking.status === "CONFIRMED" || booking.status === "COMPLETED";

      return {
        id: booking.id,
        status: booking.status,
        startTime: booking.startTime.toISOString(),
        endTime: booking.endTime.toISOString(),
        priceSnapshot: Number(booking.priceSnapshot),
        createdAt: booking.createdAt.toISOString(),
        listing: {
          id: booking.listing.id,
          title: booking.listing.title,
          parkingType: booking.listing.parkingType,
          city: booking.listing.city.name,
          locality: booking.listing.locality?.name ?? null,
          exactAddress: isConfirmedOrDone
            ? booking.listing.exactAddress
            : null,
          homeownerName: booking.listing.homeowner.fullName,
          homeownerPhone: isConfirmedOrDone
            ? booking.listing.homeowner.phone
            : null,
        },
        statusHistory: booking.statusHistory.map((item) => ({
          id: item.id,
          previousStatus: item.previousStatus,
          newStatus: item.newStatus,
          createdAt: item.createdAt.toISOString(),
        })),
      };
    });

    const incomingRequests = incomingRequestsRaw.map((booking) => {
      const revealDriverContact =
        booking.status === "CONFIRMED" || booking.status === "COMPLETED";

      return {
        id: booking.id,
        status: booking.status,
        startTime: booking.startTime.toISOString(),
        endTime: booking.endTime.toISOString(),
        priceSnapshot: Number(booking.priceSnapshot),
        createdAt: booking.createdAt.toISOString(),
        listing: {
          id: booking.listing.id,
          title: booking.listing.title,
          parkingType: booking.listing.parkingType,
          city: booking.listing.city.name,
          locality: booking.listing.locality?.name ?? null,
        },
        driver: {
          fullName: booking.driver.fullName,
          phone: revealDriverContact ? booking.driver.phone : null,
          email: revealDriverContact ? booking.driver.email : null,
        },
        statusHistory: booking.statusHistory.map((item) => ({
          id: item.id,
          previousStatus: item.previousStatus,
          newStatus: item.newStatus,
          createdAt: item.createdAt.toISOString(),
        })),
      };
    });

    return NextResponse.json({
      success: true,
      driverBookings,
      incomingRequests,
    });
  } catch (error) {
    console.error("Fetch bookings error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load bookings." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in to request a booking." },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const validation = createBookingSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your booking dates and times.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { listingId, startTime, endTime } = validation.data;
    const now = Date.now();
    if (startTime.getTime() < now - 5 * 60 * 1000) {
      return NextResponse.json(
        { success: false, message: "Start time cannot be in the past." },
        { status: 400 }
      );
    }

    if (endTime.getTime() - startTime.getTime() > MAX_BOOKING_DURATION_MS) {
      return NextResponse.json(
        {
          success: false,
          message: "Bookings cannot exceed 30 days per request.",
        },
        { status: 400 }
      );
    }

    const listing = await prisma.parkingListing.findUnique({
      where: { id: listingId },
      select: {
        id: true,
        homeownerId: true,
        status: true,
        hourlyPrice: true,
        dailyPrice: true,
      },
    });

    if (!listing || listing.status !== "APPROVED") {
      return NextResponse.json(
        {
          success: false,
          message: "This parking space is not currently available for booking.",
        },
        { status: 404 }
      );
    }

    if (listing.homeownerId === user.id) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot book your own parking space.",
        },
        { status: 400 }
      );
    }

    const price = calculateBookingPrice(
      startTime,
      endTime,
      listing.hourlyPrice !== null ? Number(listing.hourlyPrice) : null,
      listing.dailyPrice !== null ? Number(listing.dailyPrice) : null
    );

    if (!price) {
      return NextResponse.json(
        {
          success: false,
          message: "This listing does not have valid pricing configured.",
        },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const conflicting = await tx.booking.findFirst({
        where: {
          listingId: listing.id,
          status: "CONFIRMED",
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
        select: { id: true },
      });

      if (conflicting) {
        return { conflict: true as const };
      }

      const booking = await tx.booking.create({
        data: {
          listingId: listing.id,
          driverId: user.id,
          startTime,
          endTime,
          priceSnapshot: price.totalPrice,
          status: "PENDING",
          statusHistory: {
            create: {
              changedById: user.id,
              previousStatus: null,
              newStatus: "PENDING",
            },
          },
        },
        select: {
          id: true,
          status: true,
          startTime: true,
          endTime: true,
          priceSnapshot: true,
          createdAt: true,
        },
      });

      return { conflict: false as const, booking };
    });

    if (result.conflict) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This space already has a confirmed booking during the selected time window.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Booking request sent to the homeowner.",
        booking: {
          ...result.booking,
          priceSnapshot: Number(result.booking.priceSnapshot),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create booking error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit booking request. Please try again.",
      },
      { status: 500 }
    );
  }
}
