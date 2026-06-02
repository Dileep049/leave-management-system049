import { query } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const session = await getAuthenticatedUser(request);
    
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized: No active session' },
        { status: 401 }
      );
    }

    const { id, role } = session;
    const lowerRole = role.toLowerCase();
    
    let dbUser = null;
    
    if (lowerRole === 'student') {
      const [rows] = await query(
        'SELECT id, name, roll_number, email, department, phone, created_at FROM students WHERE id = ?',
        [id]
      );
      if (rows && rows.length > 0) dbUser = rows[0];
    } else if (lowerRole === 'faculty') {
      const [rows] = await query(
        'SELECT id, name, email, department, phone, created_at FROM faculty WHERE id = ?',
        [id]
      );
      if (rows && rows.length > 0) dbUser = rows[0];
    } else if (lowerRole === 'admin') {
      const [rows] = await query(
        'SELECT id, name, email, created_at FROM admins WHERE id = ?',
        [id]
      );
      if (rows && rows.length > 0) dbUser = rows[0];
    }

    // Fallback to session details if database retrieval fails or is empty
    const userData = dbUser || {
      id,
      name: session.name,
      email: session.email,
      role: lowerRole,
      department: session.department
    };

    return NextResponse.json({
      success: true,
      message: 'User profile retrieved successfully',
      data: {
        user: {
          ...userData,
          role: lowerRole
        }
      }
    });

  } catch (error) {
    console.error('Auth-Me API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
