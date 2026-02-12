import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { userDb } from "@/lib/user-db";
import { businessDb } from "@/lib/db";
import { authOptions } from "@/lib/auth/auth-options";

// GET handler to fetch a specific user
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const user = await userDb.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        emailVerified: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { error: "Error fetching user" },
      { status: 500 }
    );
  }
}

// PATCH handler to update a specific user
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
    const data = await request.json();
    const { name, email, password, role } = data;

    // Check if user exists
    const existingUser = await userDb.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if email is being changed and if it's already taken by another user
    if (email && email !== existingUser.email) {
      const emailTaken = await userDb.user.findFirst({
        where: {
          email,
          id: { not: id }
        }
      });

      if (emailTaken) {
        return NextResponse.json(
          { error: "Email is already taken by another user" },
          { status: 400 }
        );
      }
    }

    // Prepare update data
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (role !== undefined) updateData.role = role;

    // Update user
    const updatedUser = await userDb.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
      },
    });

    // Update password separately if provided
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await userDb.$executeRaw`UPDATE "User" SET password = ${hashedPassword} WHERE id = ${id}`;
    }

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Error updating user" },
      { status: 500 }
    );
  }
}

// DELETE handler to delete a specific user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    
    // Check if user exists
    const existingUser = await userDb.user.findUnique({
      where: { id },
      include: {
        accounts: true,
        sessions: true,
        domainRequests: true,
      },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Prevent admin from deleting themselves
    if (existingUser.id === session.user.id) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 400 }
      );
    }

    // Get business-related data from business database
    const [services, pricingPlans, logs] = await Promise.all([
      businessDb.service.findMany({ where: { userId: id } }),
      businessDb.pricingPlan.findMany({ where: { userId: id } }),
      businessDb.systemLog.findMany({ where: { userId: id } }),
    ]);

    // Count related data before deletion
    const deletedData = {
      services: services.length,
      accounts: existingUser.accounts.length,
      sessions: existingUser.sessions.length,
      pricingPlans: pricingPlans.length,
      logs: logs.length,
      domainRequests: existingUser.domainRequests.length,
    };

    // Delete business-related data first
    await Promise.all([
      businessDb.service.deleteMany({ where: { userId: id } }),
      businessDb.pricingPlan.deleteMany({ where: { userId: id } }),
      businessDb.systemLog.deleteMany({ where: { userId: id } }),
    ]);

    // Delete user from user database (cascade will handle accounts, sessions, domainRequests)
    await userDb.user.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "User deleted successfully",
      deletedUser: {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
      },
      deletedData,
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { error: "Error deleting user" },
      { status: 500 }
    );
  }
}