import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { updateListingSchema } from "@/lib/validations/listing";

export const instant = false;

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in first." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body: unknown = await request.json();
    const validation = updateListingSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your listing updates.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const existing = await prisma.parkingListing.findUnique({
      where: { id },
      select: { id: true, homeownerId: true, status: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Parking listing not found." },
        { status: 404 }
      );
    }

    if (existing.homeownerId !== user.id) {
      return NextResponse.json(
        { success: false, message: "You do not own this listing." },
        { status: 403 }
      );
    }

    const { status, dailyPrice, hourlyPrice } = validation.data;

    if (
      status !== undefined &&
      existing.status !== "APPROVED" &&
      existing.status !== "PAUSED"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only approved or paused listings can be toggled between live and paused.",
        },
        { status: 400 }
      );
    }

    const updated = await prisma.parkingListing.update({
      where: { id },
      data: {
        ...(status !== undefined ? { status } : {}),
        ...(dailyPrice !== undefined ? { dailyPrice } : {}),
        ...(hourlyPrice !== undefined ? { hourlyPrice } : {}),
      },
      select: {
        id: true,
        status: true,
        dailyPrice: true,
        hourlyPrice: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Parking listing updated.",
      listing: {
        ...updated,
        dailyPrice:
          updated.dailyPrice !== null ? Number(updated.dailyPrice) : null,
        hourlyPrice:
          updated.hourlyPrice !== null ? Number(updated.hourlyPrice) : null,
      },
    });
  } catch (error) {
    console.error("Update listing error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update listing." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in first." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const existing = await prisma.parkingListing.findUnique({
      where: { id },
      select: { id: true, homeownerId: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Parking listing not found." },
        { status: 404 }
      );
    }

    if (existing.homeownerId !== user.id) {
      return NextResponse.json(
        { success: false, message: "You do not own this listing." },
        { status: 403 }
      );
    }

    const activeBooking = await prisma.booking.findFirst({
      where: {
        listingId: id,
        status: { in: ["PENDING", "CONFIRMED"] },
      },
      select: { id: true },
    });

    if (activeBooking) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Resolve pending or confirmed bookings before deleting this listing.",
        },
        { status: 409 }
      );
    }

    await prisma.parkingListing.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Parking listing removed.",
    });
  } catch (error) {
    console.error("Delete listing error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to delete listing." },
      { status: 500 }
    );
  }
}
