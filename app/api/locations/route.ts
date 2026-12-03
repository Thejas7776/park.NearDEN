
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const cities = await prisma.city.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        state: true,
        localities: {
          where: {
            isActive: true,
          },
          select: {
            id: true,
            name: true,
            isPriority: true,
          },
          orderBy: {
            name: "asc",
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      cities,
    });
  } catch (error) {
    console.error("Fetch locations error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load cities and localities.",
      },
      { status: 500 }
    );
  }
}
