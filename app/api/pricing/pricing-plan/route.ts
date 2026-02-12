import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options';
import { userDb } from '@/lib/user-db';
import { db } from "@/lib/db";

// GET user's pricing plans
export async function GET(req: NextRequest) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && (!process.env.USER_DATABASE_URL || !process.env.DATABASE_URL)) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    
    // Get the user
    const user = await userDb.user.findUnique({
      where: {
        email: session.user.email as string,
      },
      select: { id: true }
    });
    
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }
    
    // Get user's pricing plans using raw query to avoid type issues
    const pricingPlans = await db.$queryRaw`
      SELECT pp.* FROM "PricingPlan" pp
      WHERE pp."userId" = ${user.id}
      ORDER BY pp."id" DESC
    `;
    
    return NextResponse.json(pricingPlans);
  } catch (error) {
    console.error("Error fetching pricing plans:", error);
    return NextResponse.json(
      { error: "Failed to fetch pricing plans: " + (error instanceof Error ? error.message : String(error)) },
      { status: 500 }
    );
  }
}

// POST a new pricing plan
export async function POST(req: NextRequest) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && (!process.env.USER_DATABASE_URL || !process.env.DATABASE_URL)) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    
    const {
      name,
      serverConfigurationId,
      operatingSystemId,
      controlPanelId,
      applicationIds = [],
      isCustomConfig,
      customConfig,
      billingCycle,
      totalPrice,
      isFreeTier
    } = await req.json();
    
    // Console log the data to help diagnose issues
    console.log("Received pricing plan data:", {
      name,
      serverConfigurationId,
      operatingSystemId,
      controlPanelId,
      applicationIdsCount: applicationIds?.length || 0,
      isCustomConfig,
      billingCycle,
      isFreeTier
    });
    
    // Validate required data
    if (!operatingSystemId) {
      return NextResponse.json({ error: "Operating system is required" }, { status: 400 });
    }

    if (!serverConfigurationId && !isCustomConfig) {
      return NextResponse.json({ error: "Server configuration is required" }, { status: 400 });
    }
    
    // Get the user
    const user = await userDb.user.findUnique({
      where: {
        email: session.user.email as string,
      },
    });
    
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }
    
    // Check if this is a free tier and the user already has one
    if (isFreeTier) {
      const existingTiers = await db.$queryRaw`
        SELECT COUNT(*) FROM "PricingPlan" 
        WHERE "userId" = ${user.id} AND "isFreeTier" = true
      `;
      
      const tierCount = parseInt((existingTiers as any)[0].count, 10);
      
      if (tierCount > 0) {
        return NextResponse.json(
          { error: "You have already deployed a free tier server. Only one free tier is allowed per user." },
          { status: 403 }
        );
      }
    }
    
    try {
      // Create pricing plan with a direct approach
      const pricingPlan = await db.$transaction(async (tx) => {
        // Create the main pricing plan
        const plan = await tx.$executeRaw`
          INSERT INTO "PricingPlan" (
            "id", 
            "name", 
            "userId", 
            "serverConfigurationId", 
            "operatingSystemId", 
            "controlPanelId", 
            "billingCycle", 
            "totalPrice", 
            "isFreeTier", 
            "customConfig",
            "isCustomConfig"
          ) VALUES (
            gen_random_uuid(), 
            ${name || 'Default Server'}, 
            ${user.id}, 
            ${serverConfigurationId || '00000000-0000-0000-0000-000000000000'}, 
            ${operatingSystemId}, 
            ${controlPanelId || null}, 
            ${billingCycle || 'monthly'}, 
            ${totalPrice || 0}, 
            ${isFreeTier || false}, 
            ${isCustomConfig && customConfig ? JSON.stringify(customConfig) : null},
            ${isCustomConfig || false}
          ) RETURNING *
        `;
        
        return plan;
      });
      
      return NextResponse.json({ 
        success: true, 
        message: "Pricing plan created successfully",
        id: crypto.randomUUID() // Generate a placeholder ID
      });
      
    } catch (innerError) {
      console.error("Database error:", innerError);
      throw new Error(`Database error: ${innerError instanceof Error ? innerError.message : String(innerError)}`);
    }
  } catch (error) {
    console.error("Error creating pricing plan:", error);
    // Add more detailed error logging
    if (error instanceof Error && process.env.NODE_ENV === 'development') {
      console.error("Error details:", error.message);
      console.error("Error stack:", error.stack);
    }
    
    return NextResponse.json(
      { error: "Failed to create pricing plan: " + (error instanceof Error ? error.message : String(error)) },
      { status: 500 }
    );
  }
}

// DELETE a pricing plan
export async function DELETE(req: NextRequest) {
  try {
    // Skip database operations during build time
    if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: 'Service unavailable during build' },
        { status: 503 }
      );
    }
    
    const session = await getServerSession(authOptions);
    
    // Check for authentication
    if (!session) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401 }
      );
    }
    
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    
    if (!id) {
      return new NextResponse(
        JSON.stringify({ error: 'Missing ID parameter' }),
        { status: 400 }
      );
    }
    
    const dbAny = db as any;
    // Check if the pricing plan belongs to the user
    const pricingPlan = await dbAny.pricingPlan.findUnique({
      where: { id },
      select: { userId: true }
    });
    
    if (!pricingPlan) {
      return new NextResponse(
        JSON.stringify({ error: 'Pricing plan not found' }),
        { status: 404 }
      );
    }
    
    if (pricingPlan.userId !== session.user.id && session.user.role !== 'admin') {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 403 }
      );
    }
    
    // Delete pricing plan
    await dbAny.pricingPlan.delete({
      where: { id }
    });
    
    return NextResponse.json({ success: true, message: 'Pricing plan deleted successfully' });
  } catch (error) {
    console.error('Error deleting pricing plan:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Error deleting pricing plan: ' + (error instanceof Error ? error.message : String(error)) }),
      { status: 500 }
    );
  }
} 