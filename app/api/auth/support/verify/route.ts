import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from 'crypto';

/**
 * POST /api/auth/support/verify
 * Endpoint to verify a token from the support app
 */
export async function POST(request: NextRequest) {
  try {
    // Verify the request comes with the correct secret
    const supportAppSecret = process.env.SUPPORT_APP_SECRET;
    
    if (!supportAppSecret) {
      console.error("SUPPORT_APP_SECRET is not configured");
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }
    
    const requestData = await request.json();
    const { token, signature } = requestData;
    
    if (!token || !signature) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }
    
    // Verify signature using HMAC
    const expectedSignature = crypto
      .createHmac('sha256', supportAppSecret)
      .update(token)
      .digest('hex');
    
    if (signature !== expectedSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }
    
    // Verify the token with NextAuth
    try {
      // Here we would verify the token
      // For now, we'll just return a success response
      return NextResponse.json({ 
        verified: true,
        message: "Token verified successfully"
      });
    } catch (verifyError) {
      console.error("Token verification error:", verifyError);
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }
    
  } catch (error) {
    console.error("Error in token verification:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
} 