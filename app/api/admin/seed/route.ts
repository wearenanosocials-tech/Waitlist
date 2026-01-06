import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import Admin from '@/models/Admin';

export async function GET(request: NextRequest) {
    try {
        // Use environment variables for default credentials
        const username = process.env.ADMIN_USERNAME || 'admin';
        const password = process.env.ADMIN_PASSWORD || 'admin123';

        await connectDB();

        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ username: username.toLowerCase() });

        if (existingAdmin) {
            return NextResponse.json(
                { error: 'Admin user already exists. Use POST to create with custom credentials.' },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create admin user
        const admin = await Admin.create({
            username: username.toLowerCase(),
            password: hashedPassword,
        });

        return NextResponse.json({
            success: true,
            message: 'Admin user created successfully',
            username: admin.username,
        });
    } catch (error) {
        console.error('Error creating admin:', error);
        return NextResponse.json(
            { error: 'Failed to create admin user' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const { username, password } = await request.json();

        if (!username || !password) {
            return NextResponse.json(
                { error: 'Username and password are required' },
                { status: 400 }
            );
        }

        await connectDB();

        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ username: username.toLowerCase() });

        if (existingAdmin) {
            return NextResponse.json(
                { error: 'Admin user already exists' },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create admin user
        const admin = await Admin.create({
            username: username.toLowerCase(),
            password: hashedPassword,
        });

        return NextResponse.json({
            success: true,
            message: 'Admin user created successfully',
            username: admin.username,
        });
    } catch (error) {
        console.error('Error creating admin:', error);
        return NextResponse.json(
            { error: 'Failed to create admin user' },
            { status: 500 }
        );
    }
}
