import { NextResponse } from 'next/server';

const JWT_SECRET = 'super_secret_jwt_key_for_college_leave_management_system_2026_sd89fhasdf';

// Self-contained Web Crypto JWT verifier for Edge Runtime compatibility
function base64urlDecode(str) {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = base64.length % 4;
  const padded = pad ? base64 + '='.repeat(4 - pad) : base64;
  return atob(padded);
}

function str2ab(str) {
  const buf = new ArrayBuffer(str.length);
  const bufView = new Uint8Array(buf);
  for (let i = 0; i < str.length; i++) {
    bufView[i] = str.charCodeAt(i);
  }
  return buf;
}

async function verifyToken(token) {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const [headerB64, payloadB64, signatureB64] = parts;
    
    const decodedPayload = base64urlDecode(payloadB64);
    const payload = JSON.parse(decodedPayload);
    
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }
    
    const encoder = new TextEncoder();
    const secretKeyData = encoder.encode(JWT_SECRET);
    
    const key = await crypto.subtle.importKey(
      'raw',
      secretKeyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    
    const dataToVerify = encoder.encode(`${headerB64}.${payloadB64}`);
    const binarySignature = base64urlDecode(signatureB64);
    const signatureBuffer = str2ab(binarySignature);
    
    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      signatureBuffer,
      dataToVerify
    );
    
    return isValid ? payload : null;
  } catch (error) {
    return null;
  }
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const isApiRoute = pathname.startsWith('/api/');

  // 1. Extract Token from Cookies or Authorization header
  let token = null;
  
  const cookieToken = request.cookies.get('token');
  if (cookieToken) {
    token = cookieToken.value;
  }

  if (!token) {
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }

  // 2. Verify Token
  const user = token ? await verifyToken(token) : null;

  // 3. Unauthorized checks
  if (!user) {
    if (isApiRoute) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized: Authentication required' },
        { status: 401 }
      );
    }
    // Redirect pages to login page
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 4. Role-Based Access Control (Authorization)
  const role = user.role.toLowerCase();

  // Route groupings permissions
  const studentPages = ['/student', '/apply-leave'];
  const facultyPages = ['/faculty'];
  const adminPages = ['/admin'];
  
  // Specific restrictions
  if (role === 'student') {
    // Student can only access student pages, leave history, profile
    const isFacultyPage = facultyPages.some(path => pathname.startsWith(path));
    const isAdminPage = adminPages.some(path => pathname.startsWith(path));
    const isReportsPage = pathname.startsWith('/reports');
    
    const isForbiddenApi = pathname.startsWith('/api/faculty') || pathname.startsWith('/api/admin');

    if (isFacultyPage || isAdminPage || isReportsPage) {
      return NextResponse.redirect(new URL('/student', request.url));
    }
    if (isApiRoute && isForbiddenApi) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Students cannot access faculty/admin endpoints' },
        { status: 403 }
      );
    }
  }

  if (role === 'faculty') {
    // Faculty can access faculty page, leave history, profile, reports, but NOT student dashboards or admin
    const isStudentDashboard = pathname === '/student' || pathname === '/apply-leave';
    const isAdminPage = adminPages.some(path => pathname.startsWith(path));
    
    const isForbiddenApi = pathname.startsWith('/api/admin');

    if (isStudentDashboard || isAdminPage) {
      return NextResponse.redirect(new URL('/faculty', request.url));
    }
    if (isApiRoute && isForbiddenApi) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Faculty cannot access admin endpoints' },
        { status: 403 }
      );
    }
  }

  if (role === 'admin') {
    // Admin can access admin page, profile, reports, but NOT student dashboards or faculty dashboard
    const isStudentDashboard = pathname === '/student' || pathname === '/apply-leave';
    const isFacultyDashboard = pathname.startsWith('/faculty');
    
    const isForbiddenApi = pathname.startsWith('/api/faculty');

    if (isStudentDashboard || isFacultyDashboard) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    if (isApiRoute && isForbiddenApi) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Admin cannot access faculty endpoints' },
        { status: 403 }
      );
    }
  }

  // 5. If authorized, proceed
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all page routes that should be protected, and all api endpoints except login/register/logout
     */
    '/student/:path*',
    '/faculty/:path*',
    '/admin/:path*',
    '/apply-leave/:path*',
    '/leave-history/:path*',
    '/profile/:path*',
    '/reports/:path*',
    
    // Protect api endpoints (excluding authentication login/register/logout)
    '/api/leaves/:path*',
    '/api/faculty/:path*',
    '/api/admin/:path*',
    '/api/dashboard/stats',
  ]
};
