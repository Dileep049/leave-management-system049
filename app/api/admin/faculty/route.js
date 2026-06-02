import { query } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

// 1. GET: List all faculty members
export async function GET(request) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session || session.role.toLowerCase() !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const [faculty] = await query(
      'SELECT id, name, email, department, phone, created_at FROM faculty ORDER BY name ASC'
    );

    return NextResponse.json({
      success: true,
      message: 'Faculty members retrieved successfully',
      data: { faculty }
    });

  } catch (error) {
    console.error('GET Admin Faculty error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

// 2. POST: Add a new faculty member
export async function POST(request) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session || session.role.toLowerCase() !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const { name, email, password, department, phone } = await request.json();

    if (!name || !email || !password || !department || !phone) {
      return NextResponse.json(
        { success: false, message: 'All fields (name, email, password, department, phone) are required' },
        { status: 400 }
      );
    }

    // Check duplicate email
    const [dupEmail] = await query('SELECT id FROM faculty WHERE email = ?', [email]);
    if (dupEmail && dupEmail.length > 0) {
      return NextResponse.json(
        { success: false, message: 'Faculty member with this email already exists' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO faculty (name, email, password, department, phone) 
       VALUES (?, ?, ?, ?, ?)`,
      [name, email, hashedPassword, department, phone]
    );

    return NextResponse.json({
      success: true,
      message: 'Faculty member added successfully',
      data: {
        id: result.insertId || null,
        name,
        email,
        department,
        phone
      }
    }, { status: 201 });

  } catch (error) {
    console.error('POST Admin Faculty error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
