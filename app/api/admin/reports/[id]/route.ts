import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { resolveReportSchema } from "@/lib/validations/moderation";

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
    const validation = resolveReportSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Invalid report action." },
        { status: 400 }
      );
    }

    const { status, pauseListing } = validation.data;

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.listingReport.findUnique({
        where: { id },
        select: { id: true, listingId: true },
      });

      if (!existing) {
        return null;
      }

      const report = await tx.listingReport.update({
        where: { id },
        data: { status },
        select: { id: true, status: true, updatedAt: true },
      });

      if (pauseListing && status === "RESOLVED") {
        await tx.parkingListing.update({
          where: { id: existing.listingId },
          data: { status: "PAUSED" },
        });
      }

      return report;
    });

    if (!result) {
      return NextResponse.json(
        { success: false, message: "Report not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        pauseListing && status === "RESOLVED"
          ? "Report resolved and listing paused."
          : `Report marked as ${status.toLowerCase()}.`,
      report: result,
    });
  } catch (error) {
    console.error("Admin report update error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update report." },
      { status: 500 }
    );
  }
}
