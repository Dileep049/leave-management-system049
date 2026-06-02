import { query } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { name, roll_number, email, password, department, phone } = await request.json();

    // Validate fields
    if (!name || !roll_number || !email || !password || !department || !phone) {
      return NextResponse.json(
        { success: false, message: 'All fields (name, roll_number, email, password, department, phone) are required' },
        { status: 400 }
      );
    }

    // 1. Check if student already exists by email
    const [existingEmail] = await query('SELECT id FROM students WHERE email = ?', [email]);
    if (existingEmail && existingEmail.length > 0) {
      return NextResponse.json(
        { success: false, message: 'A student with this email already exists' },
        { status: 400 }
      );
    }

    // 2. Check if student already exists by roll number
    const [existingRoll] = await query('SELECT id FROM students WHERE roll_number = ?', [roll_number]);
    if (existingRoll && existingRoll.length > 0) {
      return NextResponse.json(
        { success: false, message: 'A student with this roll number already exists' },
        { status: 400 }
      );
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Insert student
    const result = await query(
      `INSERT INTO students (name, roll_number, email, password, department, phone) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, roll_number, email, hashedPassword, department, phone]
    );

    return NextResponse.json({
      success: true,
      message: 'Student registered successfully',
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
    console.error('Registration API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
