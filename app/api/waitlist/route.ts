import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Waitlist from '@/models/Waitlist';

export async function POST(request: NextRequest) {
    try {
        const { email, whatsappNumber } = await request.json();

        // Validate email
        if (!email || !email.includes('@')) {
            return NextResponse.json(
                { error: 'Please provide a valid email address.' },
                { status: 400 }
            );
        }

        // Validate WhatsApp number
        if (!whatsappNumber || whatsappNumber.trim().length === 0) {
            return NextResponse.json(
                { error: 'Please provide a WhatsApp number.' },
                { status: 400 }
            );
        }

        // Connect to MongoDB
        await connectDB();

        // Check if email already exists
        const existingEntry = await Waitlist.findOne({ email: email.toLowerCase() });

        if (existingEntry) {
            return NextResponse.json(
                { error: 'This email is already on the waitlist!' },
                { status: 400 }
            );
        }

        // Create new waitlist entry
        const newEntry = await Waitlist.create({
            email,
            whatsappNumber: whatsappNumber.trim(),
        });

        return NextResponse.json({
            message: "Thanks for joining! We'll be in touch soon.",
            data: {
                email: newEntry.email,
                whatsappNumber: newEntry.whatsappNumber,
                createdAt: newEntry.createdAt,
            },
        });
    } catch (error: any) {
        console.error('Error adding to waitlist:', error);

        // Handle duplicate key error (in case of race condition)
        if (error.code === 11000) {
            return NextResponse.json(
                { error: 'This email is already on the waitlist!' },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { error: 'Something went wrong. Please try again.' },
            { status: 500 }
        );
    }
}
