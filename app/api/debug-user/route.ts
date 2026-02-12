import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { businessDb } from '@/lib/db';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Get all services for this user
    const services = await businessDb.service.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        name: true,
        userId: true,
        createdAt: true,
        icon: true,
        plan: true
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    return NextResponse.json({
      sessionUserId: session.user.id,
      sessionUserEmail: session.user.email,
      sessionUserName: session.user.name,
      servicesCount: services.length,
      services: services,
      message: 'Debug info for user services'
    });
  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}
