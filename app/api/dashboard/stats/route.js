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

    // Run parallel count queries
    const [studentsCount] = await query('SELECT COUNT(*) as count FROM students');
    const [facultyCount] = await query('SELECT COUNT(*) as count FROM faculty');
    const [leavesTotal] = await query('SELECT COUNT(*) as count FROM leaves');
    const [leavesApproved] = await query("SELECT COUNT(*) as count FROM leaves WHERE status = 'Approved'");
    const [leavesPending] = await query("SELECT COUNT(*) as count FROM leaves WHERE status = 'Pending'");
    const [leavesRejected] = await query("SELECT COUNT(*) as count FROM leaves WHERE status = 'Rejected'");

    const stats = {
      totalStudents: studentsCount[0]?.count || 0,
      totalFaculty: facultyCount[0]?.count || 0,
      totalLeaves: leavesTotal[0]?.count || 0,
      approvedLeaves: leavesApproved[0]?.count || 0,
      pendingLeaves: leavesPending[0]?.count || 0,
      rejectedLeaves: leavesRejected[0]?.count || 0,
    };

    return NextResponse.json({
      success: true,
      message: 'Dashboard statistics retrieved successfully',
      data: stats
    });

  } catch (error) {
    console.error('GET Dashboard stats error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
