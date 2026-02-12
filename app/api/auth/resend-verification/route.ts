import { NextRequest, NextResponse } from "next/server";
import { userDb } from "@/lib/user-db";
import { generateVerificationToken, sendVerificationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { email } = data;

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email is required" },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await userDb.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if user exists or not for security
      return NextResponse.json(
        { success: true, message: "Verification email sent if account exists" }
      );
    }

    // If already verified, no need to send again
    if (user.emailVerified) {
      return NextResponse.json(
        { success: false, error: "Email is already verified" },
        { status: 400 }
      );
    }

    // Generate new verification token
    const verificationToken = await generateVerificationToken(email);
    
    // Send verification email
    await sendVerificationEmail(email, verificationToken);
    
    console.log("Verification email resent to:", email);

    return NextResponse.json({
      success: true,
      message: "Verification email has been sent"
    });
  } catch (error: any) {
    console.error("Error resending verification email:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: `Error sending verification email: ${error.message || String(error)}` 
      },
      { status: 500 }
    );
  }
} 