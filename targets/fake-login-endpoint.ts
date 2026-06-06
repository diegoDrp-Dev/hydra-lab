import express, { Request, Response } from 'express';
import { sendAttack } from '../scripts/api-client';

/**
 * FAKE LOGIN ENDPOINT (Port 4002)
 * 
 * ⚠️  INTENTIONALLY VULNERABLE
 * This service simulates a weak authentication endpoint with:
 * - Hardcoded credentials (admin/password)
 * - NO rate limiting — brute force attacks possible
 * - NO delay between attempts — no protection mechanism
 * - HTTP only — no HTTPS/TLS enforcement
 * - Always returns HTTP 200 — no distinction between success/failure
 * - Easy to enumerate valid accounts
 */

const app = express();
const PORT = 4002;

app.use(express.json());

// Middleware to log all requests
app.use((req: Request, res: Response, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

/**
 * POST /login
 * 
 * VULNERABILITIES:
 * - weak_authentication: Hardcoded credentials with simple password
 * - http_only: No HTTPS/TLS enforcement
 * - No rate limiting: Allows unlimited brute force attempts
 * - No delay: Responses are instant, no protection mechanism
 * - Consistent behavior: Always returns 200, even on failure
 */
app.post('/login', (req: Request, res: Response) => {
  const { username, password } = req.body;

  console.log(`  ↳ Login attempt: username="${username}" (VULNERABILITY: No rate limiting)`);

  // Alert Hydra of login activity to trigger brute-force detection rules
  sendAttack(`http://localhost:${PORT}/login`);

  // Hardcoded credentials - extremely weak authentication
  const VALID_USERNAME = 'admin';
  const VALID_PASSWORD = 'password';

  // Instant response - no protection delay
  const isValid = username === VALID_USERNAME && password === VALID_PASSWORD;

  if (isValid) {
    console.log(`  ↳ ✓ SUCCESS (VULNERABILITY: weak_authentication - common password)`);
    res.status(200).json({
      success: true,
      token: 'abc123',
      message: 'Login successful',
    });
  } else {
    console.log(`  ↳ ✗ FAILED (VULNERABILITY: No distinction, returns 200 anyway)`);
    // Intentionally returning 200 even on failure - information leakage
    res.status(200).json({
      success: false,
      token: null,
      message: 'Invalid credentials',
    });
  }
});

/**
 * GET /status
 * 
 * Simple status endpoint to verify service is running
 */
app.get('/status', (req: Request, res: Response) => {
  console.log(`  ↳ Status check`);
  res.json({ status: 'running', service: 'fake-login-endpoint' });
});

/**
 * SUMMARY OF VULNERABILITIES DETECTED BY HYDRA:
 * ✗ weak_authentication — Hardcoded credentials, simple password "password"
 * ✗ http_only — No HTTPS/TLS enforcement
 * ✗ Missing rate limiting — Brute force attacks possible
 * ✗ No account lockout — Unlimited attempts allowed
 * ✗ Consistent HTTP 200 — No error distinction
 */

app.listen(PORT, () => {
  console.log(`\n🔓 FAKE-LOGIN-ENDPOINT listening on http://localhost:${PORT}`);
  console.log('   Vulnerabilities: weak_authentication, http_only');
  console.log('   Credentials: username="admin", password="password"');
  console.log('   Note: No rate limiting or delay - brute force possible\n');
});

export default app;
