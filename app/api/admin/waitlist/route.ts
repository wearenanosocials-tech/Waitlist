import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Waitlist from '@/models/Waitlist';

export async function GET(request: NextRequest) {
  try {
    // Check for admin session
    const sessionCookie = request.cookies.get('admin_session');

    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Connect to MongoDB
    await connectDB();

    // Fetch all waitlist entries, sorted by newest first
    const entries = await Waitlist.find({})
      .sort({ createdAt: -1 })
      .select('email whatsappNumber createdAt')
      .lean();

    return NextResponse.json({
      success: true,
      count: entries.length,
      data: entries,
    });
  } catch (error) {
    console.error('Error fetching waitlist entries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch waitlist entries.' },
      { status: 500 }
    );
  }
}
