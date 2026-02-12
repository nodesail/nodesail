import { NextRequest, NextResponse } from "next/server";
import { userDb } from "@/lib/user-db";
import { redirectSignInError } from "@/lib/auth";
import bcrypt from "bcryptjs";

/**
 * GET /api/auth/verify
 * Verify email with token from email link
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    if (!token || !email) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/auth/error?error=Missing verification information`
      );
    }

    // Find the verification token
    const verificationToken = await userDb.verificationToken.findFirst({
      where: {
        identifier: email,
        token: token,
      },
    }) as any;

    if (!verificationToken) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/auth/error?error=Invalid verification token`
      );
    }

    if (verificationToken.expires < new Date()) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/auth/error?error=Verification token expired`
      );
    }

    // Check if the user exists
    let user = await userDb.user.findUnique({
      where: { email },
    });

    // If the token has metadata, create a user from it
    if (verificationToken.metadata) {
      try {
        const userData = JSON.parse(verificationToken.metadata);
        
        if (!user) {
          // Create the user from metadata
          user = await userDb.user.create({
            data: {
              name: userData.name,
              email: userData.email,
              password: userData.password,
              role: userData.role,
              emailVerified: new Date(),
            }
          });
        } else {
          // Update the user's email verification status
          user = await userDb.user.update({
            where: { email },
            data: { emailVerified: new Date() },
          });
        }
      } catch (error) {
        console.error("Error parsing token metadata:", error);
      }
    } else {
      // Just update the user if they exist
      if (user) {
        user = await userDb.user.update({
          where: { email },
          data: { emailVerified: new Date() },
        });
      }
    }

    // Delete the verification token
    await userDb.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: email,
          token: token,
        },
      },
    });

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/auth/login?success=Your email has been verified`
    );
  } catch (error) {
    console.error("Verification error:", error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/auth/error?error=Something went wrong`
    );
  }
}

/**
 * POST /api/auth/verify
 * Verify email with code from form submission
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, code } = body;

    if (!email || !code) {
      return NextResponse.json(
        { error: "Email and verification code required" },
        { status: 400 }
      );
    }

    // Find the verification token
    const verificationToken = await userDb.verificationToken.findFirst({
      where: {
        identifier: email,
        token: code,
      },
    }) as any;

    if (!verificationToken) {
      return NextResponse.json(
        { error: "Invalid or expired verification code" },
        { status: 400 }
      );
    }

    // Process metadata if present to create user
    let user = await userDb.user.findUnique({
      where: { email },
    });

    if (verificationToken.metadata) {
      try {
        const userData = JSON.parse(verificationToken.metadata);
        
        if (!user) {
          // Create the user from metadata
          user = await userDb.user.create({
            data: {
              name: userData.name,
              email: userData.email,
              password: userData.password,
              role: userData.role,
              emailVerified: new Date(),
            }
          });
        } else {
          // Update the user's email verification status
          user = await userDb.user.update({
            where: { email },
            data: { emailVerified: new Date() },
          });
        }
      } catch (error) {
        console.error("Error parsing token metadata:", error);
        return NextResponse.json(
          { error: "Failed to process user data" },
          { status: 500 }
        );
      }
    } else if (user) {
      // Just update the user if they exist and no metadata is present
      user = await userDb.user.update({
        where: { email },
        data: { emailVerified: new Date() },
      });
    } else {
      return NextResponse.json(
        { error: "User not found and no registration data available" },
        { status: 400 }
      );
    }

    // Delete the verification token
    await userDb.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: email,
          token: code,
        },
      },
    });

    return NextResponse.json({ 
      success: true, 
      message: "Email verified successfully" 
    });
  } catch (error) {
    console.error("Verification error:", error);
    return NextResponse.json(
      { error: "Failed to verify email" },
      { status: 500 }
    );
  }
}
