import { doubleCsrf } from 'csrf-csrf';

const isProduction = process.env.NODE_ENV === 'production';

// Double-Submit Cookie CSRF protection (modern replacement for deprecated csurf)
// Protects all state-changing requests (POST, PUT, PATCH, DELETE) using cookie auth
const { generateCsrfToken, doubleCsrfProtection, invalidCsrfTokenError } = doubleCsrf({
  getSecret: () => process.env.CSRF_SECRET || process.env.JWT_SECRET || 'growo-dev-csrf-secret',
  getSessionIdentifier: (req) =>
    typeof req.cookies?.authToken === 'string' && req.cookies.authToken.length > 0
      ? req.cookies.authToken
      : 'anonymous',
  cookieName: isProduction ? '__Host-growo.x-csrf-token' : 'growo.x-csrf-token',
  cookieOptions: {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    path: '/',
  },
  ignoredMethods: ['GET', 'HEAD', 'OPTIONS'],
  getCsrfTokenFromRequest: (req) => req.headers['x-csrf-token'],
});

export { generateCsrfToken, doubleCsrfProtection, invalidCsrfTokenError };
