import { query } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import { NextResponse } from 'next/server';

// 1. PUT: Update faculty details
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
    const facultyId = Number(id);

    const { name, email, department, phone } = await request.json();

    if (!name || !email || !department || !phone) {
      return NextResponse.json(
        { success: false, message: 'All fields (name, email, department, phone) are required' },
        { status: 400 }
      );
    }

    // Verify faculty exists
    const [existing] = await query('SELECT id FROM faculty WHERE id = ?', [facultyId]);
    if (!existing || existing.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Faculty record not found' },
        { status: 404 }
      );
    }

    // Check duplicate email
    const [dupEmail] = await query('SELECT id FROM faculty WHERE email = ? AND id != ?', [email, facultyId]);
    if (dupEmail && dupEmail.length > 0) {
      return NextResponse.json(
        { success: false, message: 'A faculty member with this email already exists' },
        { status: 400 }
      );
    }

    // Update
    await query(
      `UPDATE faculty SET name = ?, email = ?, department = ?, phone = ? 
       WHERE id = ?`,
      [name, email, department, phone, facultyId]
    );

    return NextResponse.json({
      success: true,
      message: 'Faculty record updated successfully',
      data: {
        id: facultyId,
        name,
        email,
        department,
        phone
      }
    });

  } catch (error) {
    console.error('PUT Admin Faculty member error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

// 2. DELETE: Delete a faculty member record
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
    const facultyId = Number(id);

    // Verify faculty exists
    const [existing] = await query('SELECT id FROM faculty WHERE id = ?', [facultyId]);
    if (!existing || existing.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Faculty record not found' },
        { status: 404 }
      );
    }

    // Delete
    await query('DELETE FROM faculty WHERE id = ?', [facultyId]);

    return NextResponse.json({
      success: true,
      message: 'Faculty record deleted successfully'
    });

  } catch (error) {
    console.error('DELETE Admin Faculty error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
