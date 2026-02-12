import { NextResponse } from 'next/server';
import { businessDb } from '@/lib/db';

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { orderedIds } = body; // Array of application IDs in new order

    if (!Array.isArray(orderedIds)) {
      return NextResponse.json({ error: 'Invalid data format' }, { status: 400 });
    }

    // Update display order for each application
    await Promise.all(
      orderedIds.map((id, index) =>
        businessDb.application.update({
          where: { id },
          data: { displayOrder: index },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to reorder applications:', error);
    return NextResponse.json({ error: 'Failed to reorder applications' }, { status: 500 });
  }
}
