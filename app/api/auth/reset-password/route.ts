import { NextRequest, NextResponse } from "next/server";
import { userDb } from "@/lib/user-db";
import bcrypt from "bcryptjs";
import { z } from 'zod';

// Validation schema
const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

/**
 * POST /api/auth/reset-password
 * Reset a password using a token
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request data
    const validationResult = resetPasswordSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json({ error: validationResult.error.errors[0].message }, { status: 400 });
    }
    
    const { token, email, password } = validationResult.data;
    
    // Find the verification token
    const verificationToken = await userDb.verificationToken.findFirst({
      where: {
        identifier: email,
        token: token
      }
    }) as any;
    
    if (!verificationToken) {
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 400 });
    }
    
    // Check if the token has expired
    if (verificationToken.expires < new Date()) {
      // Delete expired token
      await userDb.verificationToken.delete({
        where: {
          identifier_token: {
            identifier: email,
            token: token
          }
        }
      });
      
      return NextResponse.json({ error: "Token has expired" }, { status: 400 });
    }
    
    // Check if token is a password reset token
    if (verificationToken.metadata) {
      try {
        const metadata = JSON.parse(verificationToken.metadata);
        if (metadata.type !== "password-reset") {
          return NextResponse.json({ error: "Invalid token type" }, { status: 400 });
        }
      } catch (error) {
        console.error("Error parsing token metadata:", error);
        return NextResponse.json({ error: "Invalid token" }, { status: 400 });
      }
    }
    
    // Check if user exists
    const user = await userDb.user.findUnique({
      where: { email }
    });
    
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    
    // Hash the new password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Update the user's password
    await userDb.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });
    
    // Delete the verification token
    await userDb.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: email,
          token: token
        }
      }
    });
    
    return NextResponse.json({
      success: true,
      message: "Password has been reset successfully"
    });
  } catch (error: any) {
    console.error("Error in reset password:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "An error occurred while processing your request."
      },
      { status: 500 }
    );
  }
} 