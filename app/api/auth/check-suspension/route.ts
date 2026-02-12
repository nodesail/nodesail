import { NextRequest, NextResponse } from "next/server";
import { userDb } from "@/lib/user-db";

// POST handler to check if a user is suspended
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ suspended: false });
    }

    // Find user in database
    const user = await userDb.user.findUnique({
      where: { email },
      select: { suspended: true },
    });

    if (!user) {
      return NextResponse.json({ suspended: false });
    }

    return NextResponse.json({ suspended: user.suspended || false });
  } catch (error) {
    console.error("Error checking suspension:", error);
    return NextResponse.json({ suspended: false });
  }
}
