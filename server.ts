import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { getApps, getApp, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };
import {
  getResendConfigStatus,
  isValidEmailAddress,
  SecurityEmailEventType,
  sendSecurityNotificationEmail,
} from './server/securityEmails.js';

// Initialize Firebase Admin ONLY for ID-token cryptographic verification (requires zero IAM roles)
const adminApp =
  getApps().length > 0
    ? getApp()
    : initializeApp({
        projectId: firebaseConfig.projectId,
      });
const adminAuth = getAuth(adminApp);

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

// =========================================================================
// SECURITY HEADERS & HELPERS
// =========================================================================
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const DEVICE_COOKIE_NAME = 'sr_admin_device';
const DEVICE_COOKIE_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

function parseCookies(cookieHeader?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function hashValue(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex').slice(0, 24);
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  return (req.ip || req.socket.remoteAddress || 'Unknown').slice(0, 64);
}

function parseUserAgent(ua: string): { device: string; browser: string; os: string } {
  const raw = ua || '';
  let os = 'Unknown OS';
  if (/Windows NT/i.test(raw)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(raw)) os = 'macOS';
  else if (/Android/i.test(raw)) os = 'Android';
  else if (/iPhone|iPad|iPod/i.test(raw)) os = 'iOS';
  else if (/Linux/i.test(raw)) os = 'Linux';

  let browser = 'Unknown Browser';
  if (/Edg\//i.test(raw)) browser = 'Microsoft Edge';
  else if (/OPR\/|Opera/i.test(raw)) browser = 'Opera';
  else if (/Chrome\//i.test(raw) && !/Chromium/i.test(raw)) browser = 'Google Chrome';
  else if (/Firefox\//i.test(raw)) browser = 'Mozilla Firefox';
  else if (/Safari\//i.test(raw) && !/Chrome\//i.test(raw)) browser = 'Apple Safari';

  const isMobile = /Mobile|Android|iPhone/i.test(raw);
  const isTablet = /iPad|Tablet/i.test(raw);
  const formFactor = isTablet ? 'Tablet' : isMobile ? 'Mobile' : 'Desktop';

  return {
    os,
    browser,
    device: `${formFactor} (${os})`,
  };
}

function getOrIssueDeviceId(req: Request, res: Response): string {
  const cookies = parseCookies(req.headers.cookie);
  const existing = cookies[DEVICE_COOKIE_NAME];
  if (existing && /^[a-f0-9]{24}\.[a-f0-9]{16}$/.test(existing)) {
    const [rawId, sig] = existing.split('.');
    const expectedSig = crypto
      .createHmac('sha256', DEVICE_COOKIE_SECRET)
      .update(rawId)
      .digest('hex')
      .slice(0, 16);
    if (
      sig.length === expectedSig.length &&
      crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
    ) {
      return rawId;
    }
  }

  const freshId = crypto.randomBytes(12).toString('hex');
  const sig = crypto
    .createHmac('sha256', DEVICE_COOKIE_SECRET)
    .update(freshId)
    .digest('hex')
    .slice(0, 16);
  const token = `${freshId}.${sig}`;

  // Set iframe-compatible secure cookie directly via Set-Cookie header
  const maxAge = 60 * 60 * 24 * 365;
  res.append(
    'Set-Cookie',
    `${DEVICE_COOKIE_NAME}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None; Partitioned`,
  );
  return freshId;
}

// =========================================================================
// ORIGIN / CSRF PROTECTION FOR STATE-CHANGING /api/security/* ROUTES
// =========================================================================
function verifySameOrigin(req: Request, res: Response, next: NextFunction) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return res.status(403).json({ error: 'Cross-origin request rejected.' });
      }
    } catch {
      return res.status(403).json({ error: 'Invalid Origin header.' });
    }
  }

  const xReqWith = req.headers['x-requested-with'];
  if (!origin && !xReqWith && !req.headers.authorization?.startsWith('Bearer ')) {
    return res.status(403).json({ error: 'Missing request origin verification.' });
  }
  return next();
}

// =========================================================================
// IN-MEMORY RATE LIMITER & TEMPORARY LOCKOUT TRACKER
// =========================================================================
interface RateBucket {
  count: number;
  resetAt: number;
  lockedUntil?: number;
}

const MAX_FAILED_LOGINS = 5;
const FAILED_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes lockout
const loginFailureStore = new Map<string, RateBucket>();
const genericRateStore = new Map<string, RateBucket>();

function pruneMap(map: Map<string, RateBucket>) {
  const now = Date.now();
  if (map.size < 2000) return;
  for (const [k, v] of map.entries()) {
    if (now > v.resetAt && (!v.lockedUntil || now > v.lockedUntil)) {
      map.delete(k);
    }
  }
}

function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; retryAfterSeconds: number } {
  pruneMap(genericRateStore);
  const now = Date.now();
  const entry = genericRateStore.get(key);
  if (!entry || now > entry.resetAt) {
    genericRateStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (entry.count >= maxRequests) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

function getFailureKey(ip: string, identifier: string): string {
  const cleanId = identifier.trim().toLowerCase().slice(0, 120) || 'unknown';
  return `${ip}::${hashValue(cleanId)}`;
}

// =========================================================================
// FIREBASE ID TOKEN VERIFICATION MIDDLEWARE (NO IAM ROLE REQUIRED)
// =========================================================================
interface VerifiedRequest extends Request {
  verifiedUid?: string;
  verifiedEmail?: string;
}

async function requireFirebaseAuth(req: VerifiedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication token required.' });
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentication token missing.' });
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.verifiedUid = decoded.uid;
    req.verifiedEmail = decoded.email || '';
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired authentication session.' });
  }
}

const ALLOWED_CLIENT_EVENTS = new Set<SecurityEmailEventType>([
  'LOGIN_SUCCESS',
  'NEW_DEVICE_LOGIN',
  'USER_ID_CHANGED',
  'PASSWORD_CHANGED',
  'PASSWORD_RESET_SUCCESS',
  'ADMIN_ACCOUNT_CREATED',
  'SECURITY_SETTINGS_CHANGED',
  'SESSION_TERMINATED',
  'TEST_ALERT',
]);

// =========================================================================
// SECURITY API ROUTES
// =========================================================================
app.use('/api/security', verifySameOrigin);

app.get('/api/security/session-info', (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const ua = (req.headers['user-agent'] || '').toString().slice(0, 300);
  const parsed = parseUserAgent(ua);
  const deviceId = getOrIssueDeviceId(req, res);
  const deviceFingerprint = hashValue(`${deviceId}:${parsed.os}:${parsed.browser}`);

  res.json({
    ipAddress: ip,
    deviceLabel: parsed.device,
    browser: parsed.browser,
    os: parsed.os,
    deviceFingerprint,
    serverTime: new Date().toISOString(),
  });
});

app.get('/api/security/email-status', requireFirebaseAuth, (_req: VerifiedRequest, res: Response) => {
  res.json(getResendConfigStatus());
});

app.post('/api/security/login-status', (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`login-status:${ip}`, 40, 60 * 1000);
  if (!rl.allowed) {
    return res.status(429).json({
      locked: true,
      retryAfterSeconds: rl.retryAfterSeconds,
      remainingAttempts: 0,
    });
  }

  const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier : '';
  const key = getFailureKey(ip, identifier);
  const entry = loginFailureStore.get(key);
  const now = Date.now();

  if (entry?.lockedUntil && now < entry.lockedUntil) {
    return res.json({
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.lockedUntil - now) / 1000)),
      remainingAttempts: 0,
    });
  }

  if (!entry || now > entry.resetAt) {
    return res.json({ locked: false, retryAfterSeconds: 0, remainingAttempts: MAX_FAILED_LOGINS });
  }

  return res.json({
    locked: false,
    retryAfterSeconds: 0,
    remainingAttempts: Math.max(0, MAX_FAILED_LOGINS - entry.count),
  });
});

app.post('/api/security/failed-login', async (req: Request, res: Response) => {
  pruneMap(loginFailureStore);
  const ip = getClientIp(req);
  const rl = checkRateLimit(`failed-login-ip:${ip}`, 20, 60 * 1000);
  if (!rl.allowed) {
    return res.status(429).json({ error: 'Too many requests.' });
  }

  const identifierRaw =
    typeof req.body?.identifier === 'string' ? req.body.identifier.trim().slice(0, 80) : 'unknown';
  // Mask identifier before logging/emailing so partial typos never reveal secrets
  const maskedActor = identifierRaw.includes('@')
    ? `${identifierRaw.slice(0, 2)}***@${identifierRaw.split('@')[1]}`
    : `${identifierRaw.slice(0, 2)}***`;

  const key = getFailureKey(ip, identifierRaw);
  const now = Date.now();
  let entry = loginFailureStore.get(key);

  if (!entry || now > entry.resetAt) {
    entry = { count: 1, resetAt: now + FAILED_WINDOW_MS };
  } else {
    entry.count += 1;
  }

  let locked = false;
  let retryAfterSeconds = 0;
  if (entry.count >= MAX_FAILED_LOGINS) {
    entry.lockedUntil = now + LOCKOUT_MS;
    locked = true;
    retryAfterSeconds = Math.ceil(LOCKOUT_MS / 1000);
  }
  loginFailureStore.set(key, entry);

  // Send alert email on 3rd failed attempt and when account is locked out (avoid spam)
  let emailResult: { sent: boolean; configured: boolean } = { sent: false, configured: getResendConfigStatus().configured };
  if (entry.count === 3 || entry.count === MAX_FAILED_LOGINS) {
    const ua = (req.headers['user-agent'] || '').toString().slice(0, 300);
    const parsed = parseUserAgent(ua);
    const sendRes = await sendSecurityNotificationEmail({
      eventType: 'FAILED_LOGIN',
      actorDisplay: `Login attempt (${maskedActor})`,
      summary: locked
        ? `${entry.count} consecutive failed login attempts were detected. Temporary 15-minute lockout has been applied for this client.`
        : `${entry.count} failed login attempts were detected on the Sambodhi Retreat Admin Panel.`,
      ipAddress: ip,
      deviceInfo: parsed.device,
      browserInfo: parsed.browser,
      timestampIso: new Date().toISOString(),
    });
    emailResult = { sent: sendRes.sent, configured: sendRes.configured };
  }

  res.json({
    locked,
    attempts: entry.count,
    remainingAttempts: Math.max(0, MAX_FAILED_LOGINS - entry.count),
    retryAfterSeconds,
    alertEmailSent: emailResult.sent,
  });
});

app.post('/api/security/login-clear', requireFirebaseAuth, (req: VerifiedRequest, res: Response) => {
  const ip = getClientIp(req);
  const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier : req.verifiedEmail || '';
  loginFailureStore.delete(getFailureKey(ip, identifier));
  if (req.verifiedEmail) {
    loginFailureStore.delete(getFailureKey(ip, req.verifiedEmail));
  }
  res.json({ cleared: true });
});

app.post('/api/security/password-reset-request', async (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`pwd-reset:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return res.status(429).json({
      message: 'Too many recovery requests. Please wait before trying again.',
    });
  }

  // Always return a generic non-enumerating response; only notify the configured admin alert address
  const ua = (req.headers['user-agent'] || '').toString().slice(0, 300);
  const parsed = parseUserAgent(ua);
  const emailRaw = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const masked = emailRaw.includes('@')
    ? `${emailRaw.slice(0, 2)}***@${emailRaw.split('@')[1]}`
    : 'unspecified email';

  void sendSecurityNotificationEmail({
    eventType: 'FORGOT_PASSWORD',
    actorDisplay: `Recovery request (${masked})`,
    summary:
      'A password reset request was submitted on the Sambodhi Retreat Admin login page. No reset token is included in this alert.',
    ipAddress: ip,
    deviceInfo: parsed.device,
    browserInfo: parsed.browser,
    timestampIso: new Date().toISOString(),
  }).catch(() => {});

  return res.json({
    message:
      'If an eligible registered email address exists, password reset instructions have been sent.',
  });
});

app.post('/api/security/password-reset-complete', async (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`pwd-reset-done:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return res.status(429).json({ ok: false });
  }

  const ua = (req.headers['user-agent'] || '').toString().slice(0, 300);
  const parsed = parseUserAgent(ua);
  const emailRaw = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const masked = emailRaw.includes('@')
    ? `${emailRaw.slice(0, 2)}***@${emailRaw.split('@')[1]}`
    : 'Administrator account';

  const result = await sendSecurityNotificationEmail({
    eventType: 'PASSWORD_RESET_SUCCESS',
    actorDisplay: masked,
    summary:
      'A password reset was successfully completed using a single-use recovery link. For your security, passwords and tokens are never included in emails.',
    ipAddress: ip,
    deviceInfo: parsed.device,
    browserInfo: parsed.browser,
    timestampIso: new Date().toISOString(),
  });

  return res.json({ ok: true, emailSent: result.sent, configured: result.configured });
});

app.post('/api/security/notify', requireFirebaseAuth, async (req: VerifiedRequest, res: Response) => {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`notify:${req.verifiedUid}`, 25, 15 * 60 * 1000);
  if (!rl.allowed) {
    return res.status(429).json({ error: 'Notification rate limit exceeded.' });
  }

  const eventType = String(req.body?.eventType || '') as SecurityEmailEventType;
  if (!ALLOWED_CLIENT_EVENTS.has(eventType)) {
    return res.status(400).json({ error: 'Unsupported security notification event type.' });
  }

  const summary =
    typeof req.body?.summary === 'string' ? req.body.summary.trim().slice(0, 400) : 'Admin security event occurred.';
  const actorDisplay =
    typeof req.body?.actorDisplay === 'string' && req.body.actorDisplay.trim()
      ? req.body.actorDisplay.trim().slice(0, 120)
      : req.verifiedEmail || 'Administrator';
  const requestedRecipient =
    typeof req.body?.recipientEmail === 'string' ? req.body.recipientEmail.trim() : undefined;
  const recipientEmail =
    requestedRecipient && isValidEmailAddress(requestedRecipient) ? requestedRecipient : undefined;
  const extraNote =
    typeof req.body?.extraNote === 'string' ? req.body.extraNote.trim().slice(0, 240) : undefined;

  const ua = (req.headers['user-agent'] || '').toString().slice(0, 300);
  const parsed = parseUserAgent(ua);

  const result = await sendSecurityNotificationEmail({
    eventType,
    recipientEmail,
    actorDisplay,
    summary,
    ipAddress: ip,
    deviceInfo: parsed.device,
    browserInfo: parsed.browser,
    timestampIso: new Date().toISOString(),
    extraNote,
  });

  return res.json(result);
});

app.post('/api/security/test-email', requireFirebaseAuth, async (req: VerifiedRequest, res: Response) => {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`test-email:${req.verifiedUid}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return res.status(429).json({ error: 'Please wait before sending another test email.' });
  }

  const requestedRecipient =
    typeof req.body?.recipientEmail === 'string' ? req.body.recipientEmail.trim() : undefined;
  const recipientEmail =
    requestedRecipient && isValidEmailAddress(requestedRecipient) ? requestedRecipient : undefined;
  const ua = (req.headers['user-agent'] || '').toString().slice(0, 300);
  const parsed = parseUserAgent(ua);

  const result = await sendSecurityNotificationEmail({
    eventType: 'TEST_ALERT',
    recipientEmail,
    actorDisplay: req.verifiedEmail || 'Administrator',
    summary:
      'This is a live verification email triggered from Sambodhi Retreat Admin Panel → Settings → Account Security.',
    ipAddress: ip,
    deviceInfo: parsed.device,
    browserInfo: parsed.browser,
    timestampIso: new Date().toISOString(),
  });

  return res.status(result.configured ? (result.sent ? 200 : 502) : 200).json(result);
});

// =========================================================================
// VITE MIDDLEWARE (DEV) OR STATIC DIST (PROD)
// =========================================================================
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/')) return next();
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        return res.sendFile(indexFile);
      }
      return res.status(404).send('Build output missing.');
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Sambodhi Retreat server running on http://0.0.0.0:${port}`);
  });
}

void startServer();
