import { query } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized: Authentication required' },
        { status: 401 }
      );
    }

    // Role verification
    const role = session.role.toLowerCase();
    if (role !== 'faculty' && role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Insufficient privileges' },
        { status: 403 }
      );
    }

    let sql = `
      SELECT l.*, s.name as student_name, s.roll_number, s.department 
      FROM leaves l 
      JOIN students s ON l.student_id = s.id 
      WHERE l.status = 'Pending'
    `;
    let params = [];

    // Department filter for faculty members (Admins can see all departments)
    if (role === 'faculty' && session.department) {
      sql += ' AND s.department = ?';
      params.push(session.department);
    }

    sql += ' ORDER BY l.created_at DESC';

    const [pendingLeaves] = await query(sql, params);

    return NextResponse.json({
      success: true,
      message: 'Pending leave requests retrieved successfully',
      data: { leaves: pendingLeaves }
    });

  } catch (error) {
    console.error('GET Pending Leaves API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
