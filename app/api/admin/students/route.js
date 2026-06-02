import { query } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

// 1. GET: List all students
export async function GET(request) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session || session.role.toLowerCase() !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const [students] = await query(
      'SELECT id, name, roll_number, email, department, phone, created_at FROM students ORDER BY name ASC'
    );

    return NextResponse.json({
      success: true,
      message: 'Students retrieved successfully',
      data: { students }
    });

  } catch (error) {
    console.error('GET Admin Students error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

// 2. POST: Add a new student
export async function POST(request) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session || session.role.toLowerCase() !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const { name, roll_number, email, password, department, phone } = await request.json();

    if (!name || !roll_number || !email || !password || !department || !phone) {
      return NextResponse.json(
        { success: false, message: 'All fields are required' },
        { status: 400 }
      );
    }

    // Check duplicate email
    const [dupEmail] = await query('SELECT id FROM students WHERE email = ?', [email]);
    if (dupEmail && dupEmail.length > 0) {
      return NextResponse.json(
        { success: false, message: 'Student with this email already exists' },
        { status: 400 }
      );
    }

    // Check duplicate roll number
    const [dupRoll] = await query('SELECT id FROM students WHERE roll_number = ?', [roll_number]);
    if (dupRoll && dupRoll.length > 0) {
      return NextResponse.json(
        { success: false, message: 'Student with this roll number already exists' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO students (name, roll_number, email, password, department, phone) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, roll_number, email, hashedPassword, department, phone]
    );

    return NextResponse.json({
      success: true,
      message: 'Student added successfully',
      data: {
        id: result.insertId || null,
        name,
        roll_number,
        email,
        department,
        phone
      }
    }, { status: 201 });

  } catch (error) {
    console.error('POST Admin Students error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
