import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { userDb } from "@/lib/user-db";
import { authOptions } from "@/lib/auth/auth-options";

// GET handler to fetch all users
export async function GET(request: NextRequest) {
  try {
    // Check for admin authentication with proper auth options
    const session = await getServerSession(authOptions);
    console.log("Session in API:", session); // Debug log
    
    if (!session?.user) {
      console.log("No user in session");
      return NextResponse.json({ error: "Unauthorized - No user session" }, { status: 401 });
    }
    
    if (session.user.role !== "admin") {
      console.log("User is not admin, role:", session.user.role);
      return NextResponse.json({ error: "Unauthorized - Not admin" }, { status: 401 });
    }

    try {
      // Test database connection first
      console.log('Testing database connection...');
      const testConnection = await userDb.$queryRaw`SELECT 1 as test`;
      console.log('Database connection test result:', testConnection);
      
      // Try to fetch one user to test the connection
      console.log('Attempting to fetch a single user...');
      const testUser = await userDb.user.findFirst({});
      console.log('Single user test result:', testUser);
      
      const users = await userDb.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          emailVerified: true,
          verified: true,
          suspended: true,
        },
      });
      return NextResponse.json(users);
    } catch (dbError: any) {
      console.error("Database error:", dbError);
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

// POST handler to create a new user
export async function POST(request: NextRequest) {
  try {
    // Check for admin authentication
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    const { name, email, password, role } = data;

    // Check if user already exists
    const existingUser = await userDb.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await userDb.user.create({
      data: {
        name,
        email,
        role: role || "user",
        password: hashedPassword,
      },
    });

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json(
      { error: "Error creating user" },
      { status: 500 }
    );
  }
} 