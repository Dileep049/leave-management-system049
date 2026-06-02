import { query } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import { NextResponse } from 'next/server';

// 1. PUT: Update student details
export async function PUT(request, { params }) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session || session.role.toLowerCase() !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const studentId = Number(id);

    const { name, roll_number, email, department, phone } = await request.json();

    if (!name || !roll_number || !email || !department || !phone) {
      return NextResponse.json(
        { success: false, message: 'All fields (name, roll_number, email, department, phone) are required' },
        { status: 400 }
      );
    }

    // Verify student exists
    const [existing] = await query('SELECT id FROM students WHERE id = ?', [studentId]);
    if (!existing || existing.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Student record not found' },
        { status: 404 }
      );
    }

    // Check duplicate email
    const [dupEmail] = await query('SELECT id FROM students WHERE email = ? AND id != ?', [email, studentId]);
    if (dupEmail && dupEmail.length > 0) {
      return NextResponse.json(
        { success: false, message: 'A student with this email already exists' },
        { status: 400 }
      );
    }

    // Check duplicate roll number
    const [dupRoll] = await query('SELECT id FROM students WHERE roll_number = ? AND id != ?', [roll_number, studentId]);
    if (dupRoll && dupRoll.length > 0) {
      return NextResponse.json(
        { success: false, message: 'A student with this roll number already exists' },
        { status: 400 }
      );
    }

    // Update
    await query(
      `UPDATE students SET name = ?, roll_number = ?, email = ?, department = ?, phone = ? 
       WHERE id = ?`,
      [name, roll_number, email, department, phone, studentId]
    );

    return NextResponse.json({
      success: true,
      message: 'Student record updated successfully',
      data: {
        id: studentId,
        name,
        roll_number,
        email,
        department,
        phone
      }
    });

  } catch (error) {
    console.error('PUT Admin Student error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

// 2. DELETE: Delete a student record
export async function DELETE(request, { params }) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session || session.role.toLowerCase() !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const studentId = Number(id);

    // Verify student exists
    const [existing] = await query('SELECT id FROM students WHERE id = ?', [studentId]);
    if (!existing || existing.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Student record not found' },
        { status: 404 }
      );
    }

    // Delete
    await query('DELETE FROM students WHERE id = ?', [studentId]);

    return NextResponse.json({
      success: true,
      message: 'Student record deleted successfully'
    });

  } catch (error) {
    console.error('DELETE Admin Student error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
