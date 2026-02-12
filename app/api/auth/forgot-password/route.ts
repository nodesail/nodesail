import { NextRequest, NextResponse } from "next/server";
import { checkEmailAndSendResetLink } from "@/lib/auth";
import { z } from 'zod';

// Validation schema
const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email format')
});

/**
 * POST /api/auth/forgot-password
 * Request a password reset link
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request data
    const validationResult = forgotPasswordSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json({ error: validationResult.error.errors[0].message }, { status: 400 });
    }
    
    const { email } = validationResult.data;
    
    // Check if email exists and send reset link if it does
    const result = await checkEmailAndSendResetLink(email);
    
    return NextResponse.json({
      success: result.success,
      message: result.message
    }, { status: result.success ? 200 : 404 });
    
  } catch (error: any) {
    console.error("Error in forgot password:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "An error occurred while processing your request."
      },
      { status: 500 }
    );
  }
} 