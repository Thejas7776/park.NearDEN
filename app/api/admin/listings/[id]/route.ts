import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { moderateListingSchema } from "@/lib/validations/moderation";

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

    if (!user.isAdmin) {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body: unknown = await request.json();
    const validation = moderateListingSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Invalid moderation status." },
        { status: 400 }
      );
    }

    const existing = await prisma.parkingListing.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Parking listing not found." },
        { status: 404 }
      );
    }

    const updated = await prisma.parkingListing.update({
      where: { id },
      data: { status: validation.data.status },
      select: { id: true, status: true, updatedAt: true },
    });

    return NextResponse.json({
      success: true,
      message: `Listing marked as ${updated.status.toLowerCase()}.`,
      listing: updated,
    });
  } catch (error) {
    console.error("Admin listing moderation error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update listing status." },
      { status: 500 }
    );
  }
}
