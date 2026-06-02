import { query } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function PUT(request, { params }) {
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

    const { id } = await params;
    const leaveId = Number(id);

    const body = await request.json().catch(() => ({}));
    const remark = body.remark || body.faculty_remark || 'Approved by Faculty';

    // Verify leave request exists
    const [original] = await query('SELECT * FROM leaves WHERE id = ?', [leaveId]);
    if (!original || original.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Leave request not found' },
        { status: 404 }
      );
    }

    // Perform Update
    const result = await query(
      "UPDATE leaves SET status = 'Approved', faculty_remark = ? WHERE id = ?",
      [remark, leaveId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Failed to update leave request status' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Leave request approved successfully',
      data: {
        id: leaveId,
        status: 'Approved',
        faculty_remark: remark
      }
    });

  } catch (error) {
    console.error('Approve Leave API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
