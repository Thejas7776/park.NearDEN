import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { updateBookingStatusSchema } from "@/lib/validations/booking";

export const instant = false;

type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELLED"
  | "COMPLETED";

const HOMEOWNER_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "REJECTED"],
  CONFIRMED: ["COMPLETED"],
  REJECTED: [],
  CANCELLED: [],
  COMPLETED: [],
};

const DRIVER_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CANCELLED"],
  CONFIRMED: ["CANCELLED"],
  REJECTED: [],
  CANCELLED: [],
  COMPLETED: [],
};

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
    const validation = updateBookingStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid booking status transition requested.",
        },
        { status: 400 }
      );
    }

    const nextStatus = validation.data.status;

    const outcome = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id },
        include: {
          listing: {
            select: {
              id: true,
              homeownerId: true,
            },
          },
        },
      });

      if (!booking) {
        return { kind: "not_found" as const };
      }

      const isHomeowner = booking.listing.homeownerId === user.id;
      const isDriver = booking.driverId === user.id;

      if (!isHomeowner && !isDriver) {
        return { kind: "forbidden" as const };
      }

      const allowed = isHomeowner
        ? HOMEOWNER_TRANSITIONS[booking.status]
        : DRIVER_TRANSITIONS[booking.status];

      if (!allowed.includes(nextStatus)) {
        return {
          kind: "invalid_transition" as const,
          currentStatus: booking.status,
        };
      }

      if (nextStatus === "CONFIRMED") {
        const overlap = await tx.booking.findFirst({
          where: {
            listingId: booking.listingId,
            id: { not: booking.id },
            status: "CONFIRMED",
            startTime: { lt: booking.endTime },
            endTime: { gt: booking.startTime },
          },
          select: { id: true },
        });

        if (overlap) {
          return { kind: "overlap" as const };
        }
      }

      const updated = await tx.booking.update({
        where: { id: booking.id },
        data: {
          status: nextStatus,
          statusHistory: {
            create: {
              changedById: user.id,
              previousStatus: booking.status,
              newStatus: nextStatus,
            },
          },
        },
        select: {
          id: true,
          status: true,
          updatedAt: true,
        },
      });

      return { kind: "updated" as const, booking: updated };
    });

    if (outcome.kind === "not_found") {
      return NextResponse.json(
        { success: false, message: "Booking not found." },
        { status: 404 }
      );
    }

    if (outcome.kind === "forbidden") {
      return NextResponse.json(
        { success: false, message: "You do not have permission to modify this booking." },
        { status: 403 }
      );
    }

    if (outcome.kind === "invalid_transition") {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot change booking from ${outcome.currentStatus} to ${nextStatus}.`,
        },
        { status: 400 }
      );
    }

    if (outcome.kind === "overlap") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Another booking is already confirmed for an overlapping time slot.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Booking marked as ${nextStatus.toLowerCase()}.`,
      booking: outcome.booking,
    });
  } catch (error) {
    console.error("Update booking error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update booking status." },
      { status: 500 }
    );
  }
}
