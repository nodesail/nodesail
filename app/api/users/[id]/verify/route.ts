import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { userDb } from "@/lib/user-db";
import { authOptions } from "@/lib/auth/auth-options";

// PATCH handler to manually verify/unverify a user
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { verified } = body;

    if (typeof verified !== "boolean") {
      return NextResponse.json(
        { error: "Invalid verification status" },
        { status: 400 }
      );
    }

    // Update user verification status
    const updatedUser = await userDb.user.update({
      where: { id },
      data: { 
        verified,
        // Optionally set emailVerified when manually verifying
        ...(verified && { emailVerified: new Date() })
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        emailVerified: true,
        verified: true,
        suspended: true,
      },
    });

    return NextResponse.json({
      ...updatedUser,
      message: verified ? "User verified successfully" : "User verification removed",
    });
  } catch (error: any) {
    console.error("Error updating verification status:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update verification status" },
      { status: 500 }
    );
  }
}
