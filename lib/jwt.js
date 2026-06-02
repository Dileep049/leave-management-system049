const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_for_college_leave_management_system_2026_sd89fhasdf';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Sign a JWT token (runs on standard Node.js serverless API routes)
 */
function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Helper to decode base64url (compatible with Edge and Node.js)
 */
function base64urlDecode(str) {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = base64.length % 4;
  const padded = pad ? base64 + '='.repeat(4 - pad) : base64;
  
  if (typeof atob === 'function') {
    // Edge runtime / Browser environment
    return atob(padded);
  }
  // Node.js environment
  return Buffer.from(padded, 'base64').toString('binary');
}

/**
 * Helper to convert binary string to ArrayBuffer
 */
function str2ab(str) {
  const buf = new ArrayBuffer(str.length);
  const bufView = new Uint8Array(buf);
  for (let i = 0; i < str.length; i++) {
    bufView[i] = str.charCodeAt(i);
  }
  return buf;
}

/**
 * Verify a JWT token using Web Crypto API (runs on BOTH Node.js and Next.js Edge Middleware)
 */
async function verifyToken(token) {
  if (!token) return null;
  
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const [headerB64, payloadB64, signatureB64] = parts;
    
    // 1. Decode and parse payload to check expiration
    const decodedPayload = base64urlDecode(payloadB64);
    const payload = JSON.parse(decodedPayload);
    
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      console.warn('JWT: Token has expired.');
      return null;
    }
    
    // 2. Import Key for HMAC verification using Web Crypto API
    const encoder = new TextEncoder();
    const secretKeyData = encoder.encode(JWT_SECRET);
    
    const key = await crypto.subtle.importKey(
      'raw',
      secretKeyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    
    // 3. Verify Signature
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
    console.error('JWT Verification failed:', error.message);
    return null;
  }
}

module.exports = {
  signToken,
  verifyToken
};
