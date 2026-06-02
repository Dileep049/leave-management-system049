import { query } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import { NextResponse } from 'next/server';

// 1. GET: Fetch details of a single leave request
export async function GET(request, { params }) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized: Authentication required' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const leaveId = Number(id);

    const [rows] = await query(
      `SELECT l.*, s.name as student_name, s.roll_number, s.department 
       FROM leaves l 
       JOIN students s ON l.student_id = s.id 
       WHERE l.id = ? LIMIT 1`,
      [leaveId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Leave request not found' },
        { status: 404 }
      );
    }

    const leave = rows[0];

    // Enforce that students can only see their own requests
    if (session.role.toLowerCase() === 'student' && leave.student_id !== session.id) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: You do not have permission to view this request' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Leave request retrieved successfully',
      data: { leave }
    });

  } catch (error) {
    console.error('GET Single Leave API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

// 2. PUT: Update an existing leave request
export async function PUT(request, { params }) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized: Authentication required' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const leaveId = Number(id);

    // Fetch original request first to verify permissions
    const [original] = await query('SELECT * FROM leaves WHERE id = ?', [leaveId]);
    if (!original || original.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Leave request not found' },
        { status: 404 }
      );
    }

    const originalLeave = original[0];
    const userRole = session.role.toLowerCase();

    // Check permissions
    if (userRole === 'student') {
      if (originalLeave.student_id !== session.id) {
        return NextResponse.json(
          { success: false, message: 'Forbidden: You can only update your own requests' },
          { status: 403 }
        );
      }
      if (originalLeave.status !== 'Pending') {
        return NextResponse.json(
          { success: false, message: 'Forbidden: Cannot edit a request that has already been processed' },
          { status: 400 }
        );
      }
    }

    const { leave_type, reason, from_date, to_date, total_days } = await request.json();

    // Validate edit fields
    if (!leave_type || !reason || !from_date || !to_date) {
      return NextResponse.json(
        { success: false, message: 'All fields (leave_type, reason, from_date, to_date) are required' },
        { status: 400 }
      );
    }

    const startDate = new Date(from_date);
    const endDate = new Date(to_date);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return NextResponse.json(
        { success: false, message: 'Invalid start date or end date format' },
        { status: 400 }
      );
    }

    const calculatedDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    const finalDays = total_days ? Number(total_days) : calculatedDays;

    // Perform Update
    await query(
      `UPDATE leaves SET leave_type = ?, reason = ?, from_date = ?, to_date = ?, total_days = ? 
       WHERE id = ?`,
      [leave_type, reason, from_date, to_date, finalDays, leaveId]
    );

    return NextResponse.json({
      success: true,
      message: 'Leave request updated successfully',
      data: {
        id: leaveId,
        leave_type,
        reason,
        from_date,
        to_date,
        total_days: finalDays
      }
    });

  } catch (error) {
    console.error('PUT Single Leave API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

// 3. DELETE: Cancel/Delete a leave request
export async function DELETE(request, { params }) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized: Authentication required' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const leaveId = Number(id);

    // Fetch original request to check permissions
    const [original] = await query('SELECT * FROM leaves WHERE id = ?', [leaveId]);
    if (!original || original.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Leave request not found' },
        { status: 404 }
      );
    }

    const originalLeave = original[0];
    const userRole = session.role.toLowerCase();

    // Check permissions
    if (userRole === 'student') {
      if (originalLeave.student_id !== session.id) {
        return NextResponse.json(
          { success: false, message: 'Forbidden: You can only delete your own requests' },
          { status: 403 }
        );
      }
      if (originalLeave.status !== 'Pending') {
        return NextResponse.json(
          { success: false, message: 'Forbidden: Cannot delete a request that has already been processed' },
          { status: 400 }
        );
      }
    }

    // Delete request
    await query('DELETE FROM leaves WHERE id = ?', [leaveId]);

    return NextResponse.json({
      success: true,
      message: 'Leave request deleted successfully'
    });

  } catch (error) {
    console.error('DELETE Single Leave API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
