import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { userDb } from "@/lib/user-db";
import { generateVerificationToken, sendVerificationEmail } from "@/lib/email";
import { z } from 'zod';

// Registration schema validation
const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['USER', 'ADMIN']).default('USER'),
});

/**
 * POST /api/auth/register
 * Register a new user and send verification email
 */
export async function POST(request: NextRequest) {
  console.log("=== Registration API called ===");
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.USER_DATABASE_URL) {
      console.log('Skipping registration - build time');
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    
    const body = await request.json();
    console.log("Request body received:", { ...body, password: "[REDACTED]" });
    
    // Validate request data
    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
      console.log("Validation failed:", validationResult.error.errors);
      return NextResponse.json({ error: validationResult.error.errors[0].message }, { status: 400 });
    }
    
    const { name, email, password, role } = validationResult.data;
    console.log(`Processing registration for ${email} with role ${role}`);
    
    // Test database connection first
    try {
      await userDb.$queryRaw`SELECT 1 as test`;
      console.log('Database connection verified successfully');
    } catch (dbConnError: any) {
      console.error('Database connection failed:', dbConnError);
      return NextResponse.json({ 
        error: 'Database connection failed'
      }, { status: 500 });
    }
    
    // Instead of creating a user right away, check if email is already in use
    const existingUser = await userDb.user.findUnique({
      where: { email }
    });
    
    if (existingUser) {
      // Only consider registered if email is verified
      if (existingUser.emailVerified) {
        console.log(`Email ${email} already in use with verified account`);
        return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
      }
      
      console.log(`Found existing unverified user for ${email}`);
      // Email exists but not verified - allow to re-register with rate limiting
      // The rate limiting will be handled in generateVerificationToken
    }
    
    // Hash password
    console.log("Hashing password");
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Store user data in verification token metadata
    const userData = {
      name,
      email,
      password: hashedPassword,
      role
    };
    
    try {
      console.log(`Generating verification token for ${email}`);
      // Generate verification token with user data in metadata
      // This includes rate limiting logic (60-second cooldown)
      const verificationCode = await generateVerificationToken(email, userData);
      
      console.log(`Sending verification email to ${email}`);
      // Send verification email
      await sendVerificationEmail(email, verificationCode);
      
      console.log(`Registration successful for ${email}, verification email sent`);
      return NextResponse.json({ 
        success: true, 
        message: 'Verification email sent' 
      });
    } catch (error: any) {
      console.error('Error in registration process:', error);
      
      // Handle rate limiting error
      if (error.message && error.message.includes("Please wait")) {
        console.log(`Rate limiting triggered for ${email}: ${error.message}`);
        return NextResponse.json({ 
          error: error.message 
        }, { status: 429 }); // 429 Too Many Requests
      }
      
      // Handle database errors specifically
      if (error.message && (error.message.includes("prisma") || error.message.includes("database"))) {
        console.error("Database error during registration:", error);
        return NextResponse.json({ 
          error: 'Database error occurred'
        }, { status: 500 });
      }
      
      // Handle email sending errors
      if (error.message && error.message.includes("email")) {
        console.error("Email sending error:", error);
        return NextResponse.json({ 
          error: 'Failed to send verification email'
        }, { status: 500 });
      }
      
      // Handle SMTP/network errors
      if (error.message && (error.message.includes("SMTP") || error.message.includes("ECONNREFUSED") || error.message.includes("ETIMEDOUT"))) {
        console.error("SMTP/Network error:", error);
        return NextResponse.json({ 
          error: 'Email service temporarily unavailable',
          details: 'Unable to send verification email at this time'
        }, { status: 503 });
      }
      
      console.error("Unknown error in token generation or email sending:", error);
      return NextResponse.json({ 
        error: 'Registration failed'
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Registration error - main catch block:', error);
    console.error('Error stack:', error.stack);
    
    // Handle JSON parsing errors
    if (error.message && error.message.includes('JSON')) {
      return NextResponse.json({ 
        error: 'Invalid request format',
        details: 'Request body must be valid JSON'
      }, { status: 400 });
    }
    
    // Handle database connection errors
    if (error.message && (error.message.includes('connect') || error.message.includes('ECONNREFUSED'))) {
      return NextResponse.json({ 
        error: 'Database connection failed',
        details: 'Unable to connect to database'
      }, { status: 503 });
    }
    
    // Return more detailed error information
    return NextResponse.json({ 
      error: 'Internal server error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
} 