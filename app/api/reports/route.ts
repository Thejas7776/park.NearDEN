import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { createReportSchema } from "@/lib/validations/moderation";

export const instant = false;

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in to report a listing." },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const validation = createReportSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a reason and check your report details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { listingId, reason, description } = validation.data;

    const listing = await prisma.parkingListing.findUnique({
      where: { id: listingId },
      select: { id: true, homeownerId: true, status: true },
    });

    if (!listing) {
      return NextResponse.json(
        { success: false, message: "Parking listing not found." },
        { status: 404 }
      );
    }

    if (listing.homeownerId === user.id) {
      return NextResponse.json(
        { success: false, message: "You cannot report your own listing." },
        { status: 400 }
      );
    }

    const existingPending = await prisma.listingReport.findFirst({
      where: {
        listingId,
        reporterId: user.id,
        status: "PENDING",
      },
      select: { id: true },
    });

    if (existingPending) {
      return NextResponse.json(
        {
          success: false,
          message: "You already have an open report for this parking space.",
        },
        { status: 409 }
      );
    }

    const report = await prisma.listingReport.create({
      data: {
        listingId,
        reporterId: user.id,
        reason,
        description: description ?? null,
        status: "PENDING",
      },
      select: {
        id: true,
        reason: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you. Your report has been sent to our moderation team.",
        report,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create listing report error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit report. Please try again.",
      },
      { status: 500 }
    );
  }
}
