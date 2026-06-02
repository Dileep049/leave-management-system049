import { query } from '@/lib/db';
import { signToken } from '@/lib/jwt';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { email, password, role } = await request.json();

    if (!email || !password || !role) {
      return NextResponse.json(
        { success: false, message: 'Email, password and role are required' },
        { status: 400 }
      );
    }

    const lowerRole = role.toLowerCase();
    let tableName = '';
    
    if (lowerRole === 'student') {
      tableName = 'students';
    } else if (lowerRole === 'faculty') {
      tableName = 'faculty';
    } else if (lowerRole === 'admin') {
      tableName = 'admins';
    } else {
      return NextResponse.json(
        { success: false, message: 'Invalid role specified' },
        { status: 400 }
      );
    }

    // 1. Fetch user from the appropriate table
    const [users] = await query(`SELECT * FROM ${tableName} WHERE email = ?`, [email]);
    
    if (!users || users.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const user = users[0];

    // 2. Verify hashed password
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // 3. Prepare payload & sign token
    const tokenPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: lowerRole,
      department: user.department || null,
    };

    const token = signToken(tokenPayload);

    // 4. Create Response and set secure HTTP-only cookie
    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: lowerRole,
          department: user.department || null,
          roll_number: user.roll_number || null,
          phone: user.phone || null,
        }
      }
    });

    // Set JWT token cookie
    response.headers.set(
      'Set-Cookie',
      `token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}; Secure`
    );

    return response;
  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error occurred' },
      { status: 500 }
    );
  }
}
