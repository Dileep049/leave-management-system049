const { verifyToken } = require('./jwt');

/**
 * Extract token and return user details from request (headers or cookies)
 * @param {Request} req 
 */
async function getAuthenticatedUser(req) {
  let token = null;

  // 1. Try to read from Authorization header: Bearer <token>
  try {
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  } catch (err) {
    // Ignore header read failures
  }

  // 2. Try to read from cookie
  if (!token) {
    try {
      const cookieHeader = req.headers.get('cookie') || '';
      // Find 'token=' cookie
      const tokenCookie = cookieHeader
        .split(';')
        .map(c => c.trim())
        .find(c => c.startsWith('token='));
      
      if (tokenCookie) {
        token = tokenCookie.split('=')[1];
      }
    } catch (err) {
      // Ignore cookie read failures
    }
  }

  if (!token) {
    return null;
  }

  return await verifyToken(token);
}

/**
 * Helper to check if user has the required roles
 * @param {Object} user 
 * @param {Array<string>} allowedRoles 
 */
function hasRole(user, allowedRoles) {
  if (!user || !user.role) return false;
  return allowedRoles.map(r => r.toLowerCase()).includes(user.role.toLowerCase());
}

module.exports = {
  getAuthenticatedUser,
  hasRole
};
