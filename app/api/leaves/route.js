import { query } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import { NextResponse } from 'next/server';

// 1. GET: Fetch leave requests
export async function GET(request) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized: Authentication required' },
        { status: 401 }
      );
    }

    const { id, role } = session;
    const lowerRole = role.toLowerCase();
    
    let sql = `
      SELECT l.*, s.name as student_name, s.roll_number, s.department 
      FROM leaves l 
      JOIN students s ON l.student_id = s.id
    `;
    let params = [];

    // Filter by student if student role
    if (lowerRole === 'student') {
      sql += ' WHERE l.student_id = ?';
      params.push(id);
    }

    // Sort newest first
    sql += ' ORDER BY l.created_at DESC';

    const [leaves] = await query(sql, params);

    return NextResponse.json({
      success: true,
      message: 'Leaves retrieved successfully',
      data: { leaves }
    });

  } catch (error) {
    console.error('GET Leaves API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}

// 2. POST: Submit a new leave request
export async function POST(request) {
  try {
    const session = await getAuthenticatedUser(request);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized: Authentication required' },
        { status: 401 }
      );
    }

    // Only students can apply for leaves
    if (session.role.toLowerCase() !== 'student') {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Only students can apply for leaves' },
        { status: 403 }
      );
    }

    const { leave_type, reason, from_date, to_date, total_days } = await request.json();

    // Validation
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

    if (endDate < startDate) {
      return NextResponse.json(
        { success: false, message: 'End date cannot be earlier than start date' },
        { status: 400 }
      );
    }

    // Calculate days if not provided
    const calculatedDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    const finalDays = total_days ? Number(total_days) : calculatedDays;

    // Insert request
    const result = await query(
      `INSERT INTO leaves (student_id, leave_type, reason, from_date, to_date, total_days, status) 
       VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
      [session.id, leave_type, reason, from_date, to_date, finalDays]
    );

    return NextResponse.json({
      success: true,
      message: 'Leave application submitted successfully',
      data: {
        id: result.insertId || null,
        student_id: session.id,
        leave_type,
        reason,
        from_date,
        to_date,
        total_days: finalDays,
        status: 'Pending'
      }
    }, { status: 201 });

  } catch (error) {
    console.error('POST Leaves API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
