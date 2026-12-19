// server.ts
import "dotenv/config";
import express from "express";
import crypto from "crypto";
import path from "path";
import fs from "fs";
import { getApps, getApp, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

// firebase-applet-config.json
var firebase_applet_config_default = {
  projectId: "gen-lang-client-0848780032",
  appId: "1:141075547613:web:c0f34b8378af476ad92234",
  apiKey: "AIzaSyAs_LUzirv_2Qd-UxHrGDHhIyJgXKQAGO0",
  authDomain: "gen-lang-client-0848780032.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-sambodhiretreatl-9cc9236a-33ba-4d27-a478-f7eabf1b8d79",
  storageBucket: "gen-lang-client-0848780032.firebasestorage.app",
  messagingSenderId: "141075547613",
  measurementId: "",
  oAuthClientId: "141075547613-p8184sffdihhoikomgs866o8n188g74q.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

// server/securityEmails.ts
var EVENT_METADATA = {
  LOGIN_SUCCESS: {
    subject: "Admin Login Successful \u2014 Sambodhi Retreat",
    badge: "SIGN-IN VERIFIED",
    heading: "Administrator Login Successful",
    alertTone: "info",
    advice: "If this was you, no action is required. If you do not recognize this sign-in, change your password immediately and revoke all active sessions."
  },
  NEW_DEVICE_LOGIN: {
    subject: "Security Alert: New Device Login \u2014 Sambodhi Retreat",
    badge: "NEW DEVICE",
    heading: "New Device or Browser Detected",
    alertTone: "warning",
    advice: "Your Admin Panel was accessed from a device or browser we have not seen before. If this was unexpected, terminate all active sessions and change your password right away."
  },
  FAILED_LOGIN: {
    subject: "Security Alert: Failed Admin Login Attempt \u2014 Sambodhi Retreat",
    badge: "FAILED ATTEMPT",
    heading: "Failed Login Attempt Detected",
    alertTone: "critical",
    advice: "Repeated unsuccessful login attempts were detected against your Sambodhi Retreat Admin Panel. Temporary rate limiting protects the account automatically."
  },
  USER_ID_CHANGED: {
    subject: "Security Alert: Admin User ID Changed \u2014 Sambodhi Retreat",
    badge: "ACCOUNT UPDATED",
    heading: "Administrator User ID Was Changed",
    alertTone: "warning",
    advice: "If you did not authorize this User ID change, contact the Super Admin immediately and review your Security Activity Logs."
  },
  PASSWORD_CHANGED: {
    subject: "Security Alert: Admin Password Changed \u2014 Sambodhi Retreat",
    badge: "CREDENTIALS UPDATED",
    heading: "Administrator Password Changed",
    alertTone: "warning",
    advice: "Other active sessions have been marked for termination. For your security, passwords are never included in emails."
  },
  FORGOT_PASSWORD: {
    subject: "Password Reset Requested \u2014 Sambodhi Retreat Admin",
    badge: "RECOVERY REQUEST",
    heading: "Password Reset Request Received",
    alertTone: "info",
    advice: "If you did not request a password reset, you can safely ignore this notice. Your current password remains unchanged until a valid recovery link is completed."
  },
  PASSWORD_RESET_SUCCESS: {
    subject: "Security Alert: Password Reset Completed \u2014 Sambodhi Retreat",
    badge: "PASSWORD RESET",
    heading: "Administrator Password Reset Successful",
    alertTone: "warning",
    advice: "Your admin account password was reset via recovery link. All previous sessions should be reviewed and terminated if unrecognized."
  },
  ADMIN_ACCOUNT_CREATED: {
    subject: "Security Notice: New Admin Account Created \u2014 Sambodhi Retreat",
    badge: "NEW ADMINISTRATOR",
    heading: "New Staff Admin Account Provisioned",
    alertTone: "info",
    advice: "A Super Admin created a new administrator account. Verify that the assigned role and module permissions are authorized. Credentials are never emailed in alerts."
  },
  SECURITY_SETTINGS_CHANGED: {
    subject: "Security Alert: Account Security Settings Updated \u2014 Sambodhi Retreat",
    badge: "SETTINGS CHANGED",
    heading: "Account Security Configuration Updated",
    alertTone: "info",
    advice: "Notification preferences, alert email, or security controls were updated. Review recent activity logs if this change was unexpected."
  },
  SESSION_TERMINATED: {
    subject: "Security Notice: Admin Sessions Terminated \u2014 Sambodhi Retreat",
    badge: "SESSIONS REVOKED",
    heading: "Active Admin Sessions Terminated",
    alertTone: "warning",
    advice: "One or more active sessions were revoked from your Account Security console."
  },
  TEST_ALERT: {
    subject: "Test Security Alert \u2014 Sambodhi Retreat Admin",
    badge: "VERIFICATION TEST",
    heading: "Email Security Notifications Active",
    alertTone: "info",
    advice: "Your Sambodhi Retreat Admin Panel email notification system is connected and delivering messages successfully."
  }
};
function escapeHtml(raw) {
  return String(raw).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function maskEmail(email) {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "configured";
  const visible = local.length <= 2 ? local.charAt(0) : local.slice(0, 2);
  return `${visible}***@${domain}`;
}
function isPlaceholderKey(key) {
  const trimmed = key.trim();
  if (!trimmed) return false;
  return /^re_x+$/i.test(trimmed) || trimmed.includes("YOUR_") || trimmed.includes("MY_");
}
function getResendConfigStatus() {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const defaultRecipient = (process.env.ADMIN_NOTIFICATION_EMAIL || "").trim();
  const sender = (process.env.EMAIL_FROM || "").trim();
  const missingVars = [];
  let placeholderDetected = false;
  if (!apiKey) {
    missingVars.push("RESEND_API_KEY");
  } else if (isPlaceholderKey(apiKey)) {
    placeholderDetected = true;
    missingVars.push("RESEND_API_KEY (replace placeholder key)");
  }
  if (!defaultRecipient) missingVars.push("ADMIN_NOTIFICATION_EMAIL");
  if (!sender) missingVars.push("EMAIL_FROM");
  return {
    configured: missingVars.length === 0,
    missingVars,
    placeholderDetected,
    senderEmail: sender || null,
    defaultRecipientMasked: defaultRecipient ? maskEmail(defaultRecipient) : null
  };
}
function isValidEmailAddress(email) {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) && trimmed.length <= 200;
}
function buildSecurityEmailHtml(payload) {
  const meta = EVENT_METADATA[payload.eventType] ?? EVENT_METADATA.SECURITY_SETTINGS_CHANGED;
  const dateObj = new Date(payload.timestampIso);
  const istTime = dateObj.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "full",
    timeStyle: "medium"
  });
  const utcTime = dateObj.toISOString();
  const badgeBg = meta.alertTone === "critical" ? "#7F1D1D" : meta.alertTone === "warning" ? "#A88A36" : "#173D32";
  const badgeText = meta.alertTone === "warning" ? "#10291F" : "#FFFFFF";
  const safeActor = escapeHtml(payload.actorDisplay || "Administrator");
  const safeSummary = escapeHtml(payload.summary);
  const safeIp = escapeHtml(payload.ipAddress || "Unavailable");
  const safeDevice = escapeHtml(payload.deviceInfo || "Unavailable");
  const safeBrowser = escapeHtml(payload.browserInfo || "Unavailable");
  const safeExtra = payload.extraNote ? escapeHtml(payload.extraNote) : "";
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(meta.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F6EF;font-family:'Inter',Arial,sans-serif;color:#292B28;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8F6EF;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #DFD8C5;">
          <!-- Header -->
          <tr>
            <td style="background-color:#10291F;padding:28px 32px;border-bottom:3px solid #A88A36;text-align:center;">
              <p style="margin:0;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#DFC57B;font-weight:600;">
                SAMBODHI RETREAT
              </p>
              <p style="margin:6px 0 0;font-family:Georgia,serif;font-size:20px;color:#FFFFFF;font-weight:400;">
                Admin Security Notification
              </p>
            </td>
          </tr>

          <!-- Badge & Title -->
          <tr>
            <td style="padding:32px 32px 16px;">
              <span style="display:inline-block;background-color:${badgeBg};color:${badgeText};font-size:10px;font-weight:700;letter-spacing:1.8px;padding:6px 12px;text-transform:uppercase;">
                ${escapeHtml(meta.badge)}
              </span>
              <h1 style="margin:18px 0 10px;font-family:Georgia,serif;font-size:24px;font-weight:400;color:#10291F;line-height:1.3;">
                ${escapeHtml(meta.heading)}
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.7;color:#292B28;">
                ${safeSummary}
              </p>
            </td>
          </tr>

          <!-- Details Table -->
          <tr>
            <td style="padding:8px 32px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8F6EF;border:1px solid #E5DFCE;">
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #E5DFCE;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#173D32;width:36%;">Account</td>
                  <td style="padding:12px 16px;border-bottom:1px solid #E5DFCE;font-size:13px;color:#10291F;">${safeActor}</td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #E5DFCE;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#173D32;">Date &amp; Time (IST)</td>
                  <td style="padding:12px 16px;border-bottom:1px solid #E5DFCE;font-size:13px;color:#10291F;">${escapeHtml(istTime)}<br/><span style="font-size:11px;color:#5F635D;">UTC: ${escapeHtml(utcTime)}</span></td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #E5DFCE;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#173D32;">IP Address</td>
                  <td style="padding:12px 16px;border-bottom:1px solid #E5DFCE;font-size:13px;color:#10291F;font-family:monospace;">${safeIp}</td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #E5DFCE;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#173D32;">Device</td>
                  <td style="padding:12px 16px;border-bottom:1px solid #E5DFCE;font-size:13px;color:#10291F;">${safeDevice}</td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#173D32;">Browser</td>
                  <td style="padding:12px 16px;font-size:13px;color:#10291F;">${safeBrowser}</td>
                </tr>
              </table>
              ${safeExtra ? `<p style="margin:14px 0 0;font-size:12.5px;line-height:1.6;color:#5F635D;">${safeExtra}</p>` : ""}
            </td>
          </tr>

          <!-- Security Advice -->
          <tr>
            <td style="padding:0 32px 28px;">
              <div style="border-left:3px solid #A88A36;background-color:#FAF8F3;padding:14px 16px;">
                <p style="margin:0;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#173D32;">Security Notice</p>
                <p style="margin:6px 0 0;font-size:13px;line-height:1.65;color:#292B28;">
                  ${escapeHtml(meta.advice)}
                </p>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#10291F;padding:20px 32px;text-align:center;">
              <p style="margin:0;font-size:11px;color:#DFC57B;letter-spacing:0.6px;">
                Sambodhi Retreat \xB7 Uttrayan NH-2, Jealgora, Gobindpur, Dhanbad, Jharkhand 826008
              </p>
              <p style="margin:8px 0 0;font-size:10.5px;color:#C8C9C3;line-height:1.5;">
                This automated alert never contains passwords, hashes, API keys, or reset tokens.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  const text = [
    `SAMBODHI RETREAT \u2014 ${meta.heading}`,
    "",
    payload.summary,
    "",
    `Account: ${payload.actorDisplay || "Administrator"}`,
    `Time (IST): ${istTime}`,
    `Time (UTC): ${utcTime}`,
    `IP Address: ${payload.ipAddress || "Unavailable"}`,
    `Device: ${payload.deviceInfo || "Unavailable"}`,
    `Browser: ${payload.browserInfo || "Unavailable"}`,
    payload.extraNote ? `Note: ${payload.extraNote}` : "",
    "",
    `Security Notice: ${meta.advice}`,
    "",
    "This automated alert never contains passwords, hashes, API keys, or reset tokens."
  ].filter((line) => line !== void 0).join("\n");
  return { subject: meta.subject, html, text };
}
async function sendSecurityNotificationEmail(payload) {
  const status = getResendConfigStatus();
  if (!status.configured) {
    return {
      sent: false,
      configured: false,
      reason: `Email delivery not configured. Missing: ${status.missingVars.join(", ")}.`
    };
  }
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const from = (process.env.EMAIL_FROM || "").trim();
  const envDefaultTo = (process.env.ADMIN_NOTIFICATION_EMAIL || "").trim();
  const recipients = Array.from(
    new Set(
      [payload.recipientEmail?.trim(), envDefaultTo].filter((e) => typeof e === "string" && e.length > 0 && isValidEmailAddress(e)).map((e) => e.toLowerCase())
    )
  );
  if (recipients.length === 0) {
    return {
      sent: false,
      configured: true,
      reason: "No valid recipient email address is configured."
    };
  }
  const { subject, html, text } = buildSecurityEmailHtml(payload);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject,
        html,
        text
      })
    });
    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      return {
        sent: false,
        configured: true,
        reason: `Resend API rejected request (${response.status}): ${errorText.slice(0, 220)}`
      };
    }
    const data = await response.json();
    return {
      sent: true,
      configured: true,
      id: data.id
    };
  } catch (err) {
    return {
      sent: false,
      configured: true,
      reason: err instanceof Error ? err.message : "Network error calling Resend API."
    };
  }
}

// server.ts
var adminApp = getApps().length > 0 ? getApp() : initializeApp({
  projectId: firebase_applet_config_default.projectId
});
var adminAuth = getAuth(adminApp);
var app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "64kb" }));
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
var DEVICE_COOKIE_NAME = "sr_admin_device";
var DEVICE_COOKIE_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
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
function hashValue(input) {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 24);
}
function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  return (req.ip || req.socket.remoteAddress || "Unknown").slice(0, 64);
}
function parseUserAgent(ua) {
  const raw = ua || "";
  let os = "Unknown OS";
  if (/Windows NT/i.test(raw)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(raw)) os = "macOS";
  else if (/Android/i.test(raw)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(raw)) os = "iOS";
  else if (/Linux/i.test(raw)) os = "Linux";
  let browser = "Unknown Browser";
  if (/Edg\//i.test(raw)) browser = "Microsoft Edge";
  else if (/OPR\/|Opera/i.test(raw)) browser = "Opera";
  else if (/Chrome\//i.test(raw) && !/Chromium/i.test(raw)) browser = "Google Chrome";
  else if (/Firefox\//i.test(raw)) browser = "Mozilla Firefox";
  else if (/Safari\//i.test(raw) && !/Chrome\//i.test(raw)) browser = "Apple Safari";
  const isMobile = /Mobile|Android|iPhone/i.test(raw);
  const isTablet = /iPad|Tablet/i.test(raw);
  const formFactor = isTablet ? "Tablet" : isMobile ? "Mobile" : "Desktop";
  return {
    os,
    browser,
    device: `${formFactor} (${os})`
  };
}
function getOrIssueDeviceId(req, res) {
  const cookies = parseCookies(req.headers.cookie);
  const existing = cookies[DEVICE_COOKIE_NAME];
  if (existing && /^[a-f0-9]{24}\.[a-f0-9]{16}$/.test(existing)) {
    const [rawId, sig2] = existing.split(".");
    const expectedSig = crypto.createHmac("sha256", DEVICE_COOKIE_SECRET).update(rawId).digest("hex").slice(0, 16);
    if (sig2.length === expectedSig.length && crypto.timingSafeEqual(Buffer.from(sig2), Buffer.from(expectedSig))) {
      return rawId;
    }
  }
  const freshId = crypto.randomBytes(12).toString("hex");
  const sig = crypto.createHmac("sha256", DEVICE_COOKIE_SECRET).update(freshId).digest("hex").slice(0, 16);
  const token = `${freshId}.${sig}`;
  const maxAge = 60 * 60 * 24 * 365;
  res.append(
    "Set-Cookie",
    `${DEVICE_COOKIE_NAME}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
  return freshId;
}
function verifySameOrigin(req, res, next) {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    return next();
  }
  const origin = req.headers.origin;
  const host = (req.headers["x-forwarded-host"] || req.headers.host || "").toString().split(",")[0].trim();
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return res.status(403).json({ error: "Cross-origin request rejected." });
      }
    } catch {
      return res.status(403).json({ error: "Invalid Origin header." });
    }
  }
  const xReqWith = req.headers["x-requested-with"];
  if (!origin && !xReqWith && !req.headers.authorization?.startsWith("Bearer ")) {
    return res.status(403).json({ error: "Missing request origin verification." });
  }
  return next();
}
var MAX_FAILED_LOGINS = 5;
var FAILED_WINDOW_MS = 15 * 60 * 1e3;
var LOCKOUT_MS = 15 * 60 * 1e3;
var loginFailureStore = /* @__PURE__ */ new Map();
var genericRateStore = /* @__PURE__ */ new Map();
function pruneMap(map) {
  const now = Date.now();
  if (map.size < 2e3) return;
  for (const [k, v] of map.entries()) {
    if (now > v.resetAt && (!v.lockedUntil || now > v.lockedUntil)) {
      map.delete(k);
    }
  }
}
function checkRateLimit(key, maxRequests, windowMs) {
  pruneMap(genericRateStore);
  const now = Date.now();
  const entry = genericRateStore.get(key);
  if (!entry || now > entry.resetAt) {
    genericRateStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (entry.count >= maxRequests) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1e3)) };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
function getFailureKey(ip, identifier) {
  const cleanId = identifier.trim().toLowerCase().slice(0, 120) || "unknown";
  return `${ip}::${hashValue(cleanId)}`;
}
async function requireFirebaseAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication token required." });
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    return res.status(401).json({ error: "Authentication token missing." });
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.verifiedUid = decoded.uid;
    req.verifiedEmail = decoded.email || "";
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired authentication session." });
  }
}
var ALLOWED_CLIENT_EVENTS = /* @__PURE__ */ new Set([
  "LOGIN_SUCCESS",
  "NEW_DEVICE_LOGIN",
  "USER_ID_CHANGED",
  "PASSWORD_CHANGED",
  "PASSWORD_RESET_SUCCESS",
  "ADMIN_ACCOUNT_CREATED",
  "SECURITY_SETTINGS_CHANGED",
  "SESSION_TERMINATED",
  "TEST_ALERT"
]);
app.use("/api/security", verifySameOrigin);
app.get("/api/security/session-info", (req, res) => {
  const ip = getClientIp(req);
  const ua = (req.headers["user-agent"] || "").toString().slice(0, 300);
  const parsed = parseUserAgent(ua);
  const deviceId = getOrIssueDeviceId(req, res);
  const deviceFingerprint = hashValue(`${deviceId}:${parsed.os}:${parsed.browser}`);
  res.json({
    ipAddress: ip,
    deviceLabel: parsed.device,
    browser: parsed.browser,
    os: parsed.os,
    deviceFingerprint,
    serverTime: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.get("/api/security/email-status", requireFirebaseAuth, (_req, res) => {
  res.json(getResendConfigStatus());
});
app.post("/api/security/login-status", (req, res) => {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`login-status:${ip}`, 40, 60 * 1e3);
  if (!rl.allowed) {
    return res.status(429).json({
      locked: true,
      retryAfterSeconds: rl.retryAfterSeconds,
      remainingAttempts: 0
    });
  }
  const identifier = typeof req.body?.identifier === "string" ? req.body.identifier : "";
  const key = getFailureKey(ip, identifier);
  const entry = loginFailureStore.get(key);
  const now = Date.now();
  if (entry?.lockedUntil && now < entry.lockedUntil) {
    return res.json({
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.lockedUntil - now) / 1e3)),
      remainingAttempts: 0
    });
  }
  if (!entry || now > entry.resetAt) {
    return res.json({ locked: false, retryAfterSeconds: 0, remainingAttempts: MAX_FAILED_LOGINS });
  }
  return res.json({
    locked: false,
    retryAfterSeconds: 0,
    remainingAttempts: Math.max(0, MAX_FAILED_LOGINS - entry.count)
  });
});
app.post("/api/security/failed-login", async (req, res) => {
  pruneMap(loginFailureStore);
  const ip = getClientIp(req);
  const rl = checkRateLimit(`failed-login-ip:${ip}`, 20, 60 * 1e3);
  if (!rl.allowed) {
    return res.status(429).json({ error: "Too many requests." });
  }
  const identifierRaw = typeof req.body?.identifier === "string" ? req.body.identifier.trim().slice(0, 80) : "unknown";
  const maskedActor = identifierRaw.includes("@") ? `${identifierRaw.slice(0, 2)}***@${identifierRaw.split("@")[1]}` : `${identifierRaw.slice(0, 2)}***`;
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
    retryAfterSeconds = Math.ceil(LOCKOUT_MS / 1e3);
  }
  loginFailureStore.set(key, entry);
  let emailResult = { sent: false, configured: getResendConfigStatus().configured };
  if (entry.count === 3 || entry.count === MAX_FAILED_LOGINS) {
    const ua = (req.headers["user-agent"] || "").toString().slice(0, 300);
    const parsed = parseUserAgent(ua);
    const sendRes = await sendSecurityNotificationEmail({
      eventType: "FAILED_LOGIN",
      actorDisplay: `Login attempt (${maskedActor})`,
      summary: locked ? `${entry.count} consecutive failed login attempts were detected. Temporary 15-minute lockout has been applied for this client.` : `${entry.count} failed login attempts were detected on the Sambodhi Retreat Admin Panel.`,
      ipAddress: ip,
      deviceInfo: parsed.device,
      browserInfo: parsed.browser,
      timestampIso: (/* @__PURE__ */ new Date()).toISOString()
    });
    emailResult = { sent: sendRes.sent, configured: sendRes.configured };
  }
  res.json({
    locked,
    attempts: entry.count,
    remainingAttempts: Math.max(0, MAX_FAILED_LOGINS - entry.count),
    retryAfterSeconds,
    alertEmailSent: emailResult.sent
  });
});
app.post("/api/security/login-clear", requireFirebaseAuth, (req, res) => {
  const ip = getClientIp(req);
  const identifier = typeof req.body?.identifier === "string" ? req.body.identifier : req.verifiedEmail || "";
  loginFailureStore.delete(getFailureKey(ip, identifier));
  if (req.verifiedEmail) {
    loginFailureStore.delete(getFailureKey(ip, req.verifiedEmail));
  }
  res.json({ cleared: true });
});
app.post("/api/security/password-reset-request", async (req, res) => {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`pwd-reset:${ip}`, 5, 15 * 60 * 1e3);
  if (!rl.allowed) {
    return res.status(429).json({
      message: "Too many recovery requests. Please wait before trying again."
    });
  }
  const ua = (req.headers["user-agent"] || "").toString().slice(0, 300);
  const parsed = parseUserAgent(ua);
  const emailRaw = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const masked = emailRaw.includes("@") ? `${emailRaw.slice(0, 2)}***@${emailRaw.split("@")[1]}` : "unspecified email";
  void sendSecurityNotificationEmail({
    eventType: "FORGOT_PASSWORD",
    actorDisplay: `Recovery request (${masked})`,
    summary: "A password reset request was submitted on the Sambodhi Retreat Admin login page. No reset token is included in this alert.",
    ipAddress: ip,
    deviceInfo: parsed.device,
    browserInfo: parsed.browser,
    timestampIso: (/* @__PURE__ */ new Date()).toISOString()
  }).catch(() => {
  });
  return res.json({
    message: "If an eligible registered email address exists, password reset instructions have been sent."
  });
});
app.post("/api/security/password-reset-complete", async (req, res) => {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`pwd-reset-done:${ip}`, 5, 15 * 60 * 1e3);
  if (!rl.allowed) {
    return res.status(429).json({ ok: false });
  }
  const ua = (req.headers["user-agent"] || "").toString().slice(0, 300);
  const parsed = parseUserAgent(ua);
  const emailRaw = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const masked = emailRaw.includes("@") ? `${emailRaw.slice(0, 2)}***@${emailRaw.split("@")[1]}` : "Administrator account";
  const result = await sendSecurityNotificationEmail({
    eventType: "PASSWORD_RESET_SUCCESS",
    actorDisplay: masked,
    summary: "A password reset was successfully completed using a single-use recovery link. For your security, passwords and tokens are never included in emails.",
    ipAddress: ip,
    deviceInfo: parsed.device,
    browserInfo: parsed.browser,
    timestampIso: (/* @__PURE__ */ new Date()).toISOString()
  });
  return res.json({ ok: true, emailSent: result.sent, configured: result.configured });
});
app.post("/api/security/notify", requireFirebaseAuth, async (req, res) => {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`notify:${req.verifiedUid}`, 25, 15 * 60 * 1e3);
  if (!rl.allowed) {
    return res.status(429).json({ error: "Notification rate limit exceeded." });
  }
  const eventType = String(req.body?.eventType || "");
  if (!ALLOWED_CLIENT_EVENTS.has(eventType)) {
    return res.status(400).json({ error: "Unsupported security notification event type." });
  }
  const summary = typeof req.body?.summary === "string" ? req.body.summary.trim().slice(0, 400) : "Admin security event occurred.";
  const actorDisplay = typeof req.body?.actorDisplay === "string" && req.body.actorDisplay.trim() ? req.body.actorDisplay.trim().slice(0, 120) : req.verifiedEmail || "Administrator";
  const requestedRecipient = typeof req.body?.recipientEmail === "string" ? req.body.recipientEmail.trim() : void 0;
  const recipientEmail = requestedRecipient && isValidEmailAddress(requestedRecipient) ? requestedRecipient : void 0;
  const extraNote = typeof req.body?.extraNote === "string" ? req.body.extraNote.trim().slice(0, 240) : void 0;
  const ua = (req.headers["user-agent"] || "").toString().slice(0, 300);
  const parsed = parseUserAgent(ua);
  const result = await sendSecurityNotificationEmail({
    eventType,
    recipientEmail,
    actorDisplay,
    summary,
    ipAddress: ip,
    deviceInfo: parsed.device,
    browserInfo: parsed.browser,
    timestampIso: (/* @__PURE__ */ new Date()).toISOString(),
    extraNote
  });
  return res.json(result);
});
app.post("/api/security/test-email", requireFirebaseAuth, async (req, res) => {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`test-email:${req.verifiedUid}`, 5, 10 * 60 * 1e3);
  if (!rl.allowed) {
    return res.status(429).json({ error: "Please wait before sending another test email." });
  }
  const requestedRecipient = typeof req.body?.recipientEmail === "string" ? req.body.recipientEmail.trim() : void 0;
  const recipientEmail = requestedRecipient && isValidEmailAddress(requestedRecipient) ? requestedRecipient : void 0;
  const ua = (req.headers["user-agent"] || "").toString().slice(0, 300);
  const parsed = parseUserAgent(ua);
  const result = await sendSecurityNotificationEmail({
    eventType: "TEST_ALERT",
    recipientEmail,
    actorDisplay: req.verifiedEmail || "Administrator",
    summary: "This is a live verification email triggered from Sambodhi Retreat Admin Panel \u2192 Settings \u2192 Account Security.",
    ipAddress: ip,
    deviceInfo: parsed.device,
    browserInfo: parsed.browser,
    timestampIso: (/* @__PURE__ */ new Date()).toISOString()
  });
  return res.status(result.configured ? result.sent ? 200 : 502 : 200).json(result);
});
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith("/api/")) return next();
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        return res.sendFile(indexFile);
      }
      return res.status(404).send("Build output missing.");
    });
  }
  const port = Number(process.env.PORT || 3e3);
  app.listen(port, "0.0.0.0", () => {
    console.log(`Sambodhi Retreat server running on http://0.0.0.0:${port}`);
  });
}
void startServer();
