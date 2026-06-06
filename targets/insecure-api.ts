import express, { Request, Response } from 'express';

/**
 * INSECURE API (Port 4000)
 * 
 * ⚠️  INTENTIONALLY VULNERABLE
 * This service simulates a completely insecure API with multiple security issues:
 * - NO CSP (Content Security Policy) — allows XSS attacks
 * - NO HSTS (HTTP Strict Transport Security) — operates over HTTP only
 * - NO X-Frame-Options — vulnerable to clickjacking
 * - NO X-Content-Type-Options — vulnerable to MIME sniffing
 * - Deliberate slow endpoints — denial of service vulnerability
 * - Exposed sensitive data — credentials in public endpoints
 * - No rate limiting on login — brute force attacks possible
 */

const app = express();
const PORT = 4000;

app.use(express.json());

// Middleware to log all requests
app.use((req: Request, res: Response, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

/**
 * GET /api/public-data
 * 
 * VULNERABILITY: Exposes sensitive data without authentication
 * Simulates a misconfiguration where private user data is accessible
 */
app.get('/api/public-data', (req: Request, res: Response) => {
  console.log('  ↳ Returning simulated sensitive data (VULNERABILITY: No auth required)');

  // Intentionally returning fake but realistic-looking credentials
  res.json({
    email: 'admin@example.com',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
    password: 'hashed_but_exposed',
    userId: 42,
  });
});

/**
 * POST /api/login
 * 
 * VULNERABILITIES:
 * - No rate limiting (brute force possible)
 * - Accepts any password with 3+ characters
 * - Always returns 200, no distinction between success/failure
 * - No account lockout mechanism
 */
app.post('/api/login', (req: Request, res: Response) => {
  const { username, password } = req.body;

  console.log(`  ↳ Login attempt: ${username} (VULNERABILITY: No rate limit)`);

  // Intentionally weak validation
  if (password && password.length >= 3) {
    console.log(`  ↳ Login granted (VULNERABILITY: Weak password policy)`);
    res.json({ token: 'fake_jwt_token_' + Date.now() });
  } else {
    console.log(`  ↳ Login denied but returns 200 (VULNERABILITY: Information leakage)`);
    res.json({ token: null });
  }
});

/**
 * GET /api/slow
 * 
 * VULNERABILITY: Deliberate slow response
 * Simulates a denial of service vector where endpoints intentionally delay
 * This tests if the Hydra engine can detect slow_response violations
 */
app.get('/api/slow', (req: Request, res: Response) => {
  const delay = Math.floor(Math.random() * (8000 - 3000 + 1)) + 3000; // 3-8 seconds
  console.log(`  ↳ Delaying response by ${delay}ms (VULNERABILITY: slow_response)`);

  setTimeout(() => {
    res.json({ message: `Response delayed by ${delay}ms` });
  }, delay);
});

/**
 * GET /api/raw
 * 
 * VULNERABILITY: Missing Content-Type header
 * This endpoint deliberately doesn't set Content-Type header,
 * making it vulnerable to MIME sniffing attacks
 */
app.get('/api/raw', (req: Request, res: Response) => {
  console.log(`  ↳ Responding without Content-Type header (VULNERABILITY: missing_content_type_options)`);

  // Intentionally not setting Content-Type
  res.send('Raw response without proper content type');
});

/**
 * SUMMARY OF VULNERABILITIES DETECTED BY HYDRA:
 * ✗ missing_csp — No Content-Security-Policy header
 * ✗ missing_hsts — No Strict-Transport-Security header
 * ✗ missing_x_frame_options — No X-Frame-Options header
 * ✗ missing_content_type_options — No X-Content-Type-Options header
 * ✗ http_only — No HTTPS/TLS enforcement
 * ✗ slow_response — /api/slow endpoint with 3-8s delay
 */

app.listen(PORT, () => {
  console.log(`\n🚨 INSECURE-API listening on http://localhost:${PORT}`);
  console.log('   Vulnerabilities: missing_csp, missing_hsts, missing_x_frame_options,');
  console.log('                    missing_content_type_options, http_only, slow_response\n');
});

export default app;
