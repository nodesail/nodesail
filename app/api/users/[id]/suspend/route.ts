import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { userDb } from "@/lib/user-db";
import { authOptions } from "@/lib/auth/auth-options";
import { getRedisClient } from "@/lib/redis";

// PATCH handler to suspend/unsuspend a user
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
    const { suspended } = body;

    if (typeof suspended !== "boolean") {
      return NextResponse.json(
        { error: "Invalid suspension status" },
        { status: 400 }
      );
    }

    // Update user suspension status
    const updatedUser = await userDb.user.update({
      where: { id },
      data: { suspended },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        emailVerified: true,
        suspended: true,
        verified: true,
      },
    });

    // If user is being suspended, invalidate all their sessions
    if (suspended) {
      try {
        // Delete all sessions from database
        await userDb.session.deleteMany({
          where: { userId: id },
        });
        console.log(`Deleted all database sessions for suspended user: ${id}`);

        // Clear Redis cache for this user
        try {
          const redis = await getRedisClient();
          if (redis) {
            // Clear user session cache
            await redis.del(`user_session:${id}`);

            // Clear email-based session cache if email exists
            if (updatedUser.email) {
              await redis.del(`user_session_email:${updatedUser.email}`);
            }

            console.log(`Cleared Redis session cache for suspended user: ${id}`);
          }
        } catch (redisError) {
          console.error("Error clearing Redis cache:", redisError);
          // Continue even if Redis fails
        }
      } catch (sessionError) {
        console.error("Error deleting user sessions:", sessionError);
        // Continue even if session deletion fails
      }
    }

    return NextResponse.json({
      ...updatedUser,
      sessionsCleared: suspended,
    });
  } catch (error: any) {
    console.error("Error updating suspension status:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update suspension status" },
      { status: 500 }
    );
  }
}
