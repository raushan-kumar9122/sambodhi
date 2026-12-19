export type SecurityEmailEventType =
  | 'LOGIN_SUCCESS'
  | 'NEW_DEVICE_LOGIN'
  | 'FAILED_LOGIN'
  | 'USER_ID_CHANGED'
  | 'PASSWORD_CHANGED'
  | 'FORGOT_PASSWORD'
  | 'PASSWORD_RESET_SUCCESS'
  | 'ADMIN_ACCOUNT_CREATED'
  | 'SECURITY_SETTINGS_CHANGED'
  | 'SESSION_TERMINATED'
  | 'TEST_ALERT';

export interface EmailConfigStatus {
  configured: boolean;
  missingVars: string[];
  placeholderDetected: boolean;
  senderEmail: string | null;
  defaultRecipientMasked: string | null;
}

export interface SecurityEmailPayload {
  eventType: SecurityEmailEventType;
  recipientEmail?: string;
  actorDisplay?: string;
  summary: string;
  ipAddress: string;
  deviceInfo: string;
  browserInfo: string;
  timestampIso: string;
  extraNote?: string;
}

const EVENT_METADATA: Record<
  SecurityEmailEventType,
  { subject: string; badge: string; heading: string; alertTone: 'info' | 'warning' | 'critical'; advice: string }
> = {
  LOGIN_SUCCESS: {
    subject: 'Admin Login Successful — Sambodhi Retreat',
    badge: 'SIGN-IN VERIFIED',
    heading: 'Administrator Login Successful',
    alertTone: 'info',
    advice: 'If this was you, no action is required. If you do not recognize this sign-in, change your password immediately and revoke all active sessions.',
  },
  NEW_DEVICE_LOGIN: {
    subject: 'Security Alert: New Device Login — Sambodhi Retreat',
    badge: 'NEW DEVICE',
    heading: 'New Device or Browser Detected',
    alertTone: 'warning',
    advice: 'Your Admin Panel was accessed from a device or browser we have not seen before. If this was unexpected, terminate all active sessions and change your password right away.',
  },
  FAILED_LOGIN: {
    subject: 'Security Alert: Failed Admin Login Attempt — Sambodhi Retreat',
    badge: 'FAILED ATTEMPT',
    heading: 'Failed Login Attempt Detected',
    alertTone: 'critical',
    advice: 'Repeated unsuccessful login attempts were detected against your Sambodhi Retreat Admin Panel. Temporary rate limiting protects the account automatically.',
  },
  USER_ID_CHANGED: {
    subject: 'Security Alert: Admin User ID Changed — Sambodhi Retreat',
    badge: 'ACCOUNT UPDATED',
    heading: 'Administrator User ID Was Changed',
    alertTone: 'warning',
    advice: 'If you did not authorize this User ID change, contact the Super Admin immediately and review your Security Activity Logs.',
  },
  PASSWORD_CHANGED: {
    subject: 'Security Alert: Admin Password Changed — Sambodhi Retreat',
    badge: 'CREDENTIALS UPDATED',
    heading: 'Administrator Password Changed',
    alertTone: 'warning',
    advice: 'Other active sessions have been marked for termination. For your security, passwords are never included in emails.',
  },
  FORGOT_PASSWORD: {
    subject: 'Password Reset Requested — Sambodhi Retreat Admin',
    badge: 'RECOVERY REQUEST',
    heading: 'Password Reset Request Received',
    alertTone: 'info',
    advice: 'If you did not request a password reset, you can safely ignore this notice. Your current password remains unchanged until a valid recovery link is completed.',
  },
  PASSWORD_RESET_SUCCESS: {
    subject: 'Security Alert: Password Reset Completed — Sambodhi Retreat',
    badge: 'PASSWORD RESET',
    heading: 'Administrator Password Reset Successful',
    alertTone: 'warning',
    advice: 'Your admin account password was reset via recovery link. All previous sessions should be reviewed and terminated if unrecognized.',
  },
  ADMIN_ACCOUNT_CREATED: {
    subject: 'Security Notice: New Admin Account Created — Sambodhi Retreat',
    badge: 'NEW ADMINISTRATOR',
    heading: 'New Staff Admin Account Provisioned',
    alertTone: 'info',
    advice: 'A Super Admin created a new administrator account. Verify that the assigned role and module permissions are authorized. Credentials are never emailed in alerts.',
  },
  SECURITY_SETTINGS_CHANGED: {
    subject: 'Security Alert: Account Security Settings Updated — Sambodhi Retreat',
    badge: 'SETTINGS CHANGED',
    heading: 'Account Security Configuration Updated',
    alertTone: 'info',
    advice: 'Notification preferences, alert email, or security controls were updated. Review recent activity logs if this change was unexpected.',
  },
  SESSION_TERMINATED: {
    subject: 'Security Notice: Admin Sessions Terminated — Sambodhi Retreat',
    badge: 'SESSIONS REVOKED',
    heading: 'Active Admin Sessions Terminated',
    alertTone: 'warning',
    advice: 'One or more active sessions were revoked from your Account Security console.',
  },
  TEST_ALERT: {
    subject: 'Test Security Alert — Sambodhi Retreat Admin',
    badge: 'VERIFICATION TEST',
    heading: 'Email Security Notifications Active',
    alertTone: 'info',
    advice: 'Your Sambodhi Retreat Admin Panel email notification system is connected and delivering messages successfully.',
  },
};

function escapeHtml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return 'configured';
  const visible = local.length <= 2 ? local.charAt(0) : local.slice(0, 2);
  return `${visible}***@${domain}`;
}

export function isPlaceholderKey(key: string): boolean {
  const trimmed = key.trim();
  if (!trimmed) return false;
  return /^re_x+$/i.test(trimmed) || trimmed.includes('YOUR_') || trimmed.includes('MY_');
}

export function getResendConfigStatus(): EmailConfigStatus {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const defaultRecipient = (process.env.ADMIN_NOTIFICATION_EMAIL || '').trim();
  const sender = (process.env.EMAIL_FROM || '').trim();

  const missingVars: string[] = [];
  let placeholderDetected = false;

  if (!apiKey) {
    missingVars.push('RESEND_API_KEY');
  } else if (isPlaceholderKey(apiKey)) {
    placeholderDetected = true;
    missingVars.push('RESEND_API_KEY (replace placeholder key)');
  }

  if (!defaultRecipient) missingVars.push('ADMIN_NOTIFICATION_EMAIL');
  if (!sender) missingVars.push('EMAIL_FROM');

  return {
    configured: missingVars.length === 0,
    missingVars,
    placeholderDetected,
    senderEmail: sender || null,
    defaultRecipientMasked: defaultRecipient ? maskEmail(defaultRecipient) : null,
  };
}

export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) && trimmed.length <= 200;
}

export function buildSecurityEmailHtml(payload: SecurityEmailPayload): {
  subject: string;
  html: string;
  text: string;
} {
  const meta = EVENT_METADATA[payload.eventType] ?? EVENT_METADATA.SECURITY_SETTINGS_CHANGED;
  const dateObj = new Date(payload.timestampIso);
  const istTime = dateObj.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'full',
    timeStyle: 'medium',
  });
  const utcTime = dateObj.toISOString();

  const badgeBg =
    meta.alertTone === 'critical'
      ? '#7F1D1D'
      : meta.alertTone === 'warning'
        ? '#A88A36'
        : '#173D32';
  const badgeText = meta.alertTone === 'warning' ? '#10291F' : '#FFFFFF';

  const safeActor = escapeHtml(payload.actorDisplay || 'Administrator');
  const safeSummary = escapeHtml(payload.summary);
  const safeIp = escapeHtml(payload.ipAddress || 'Unavailable');
  const safeDevice = escapeHtml(payload.deviceInfo || 'Unavailable');
  const safeBrowser = escapeHtml(payload.browserInfo || 'Unavailable');
  const safeExtra = payload.extraNote ? escapeHtml(payload.extraNote) : '';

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
              ${
                safeExtra
                  ? `<p style="margin:14px 0 0;font-size:12.5px;line-height:1.6;color:#5F635D;">${safeExtra}</p>`
                  : ''
              }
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
                Sambodhi Retreat · Uttrayan NH-2, Jealgora, Gobindpur, Dhanbad, Jharkhand 826008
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
    `SAMBODHI RETREAT — ${meta.heading}`,
    '',
    payload.summary,
    '',
    `Account: ${payload.actorDisplay || 'Administrator'}`,
    `Time (IST): ${istTime}`,
    `Time (UTC): ${utcTime}`,
    `IP Address: ${payload.ipAddress || 'Unavailable'}`,
    `Device: ${payload.deviceInfo || 'Unavailable'}`,
    `Browser: ${payload.browserInfo || 'Unavailable'}`,
    payload.extraNote ? `Note: ${payload.extraNote}` : '',
    '',
    `Security Notice: ${meta.advice}`,
    '',
    'This automated alert never contains passwords, hashes, API keys, or reset tokens.',
  ]
    .filter((line) => line !== undefined)
    .join('\n');

  return { subject: meta.subject, html, text };
}

export async function sendSecurityNotificationEmail(payload: SecurityEmailPayload): Promise<{
  sent: boolean;
  configured: boolean;
  id?: string;
  reason?: string;
}> {
  const status = getResendConfigStatus();
  if (!status.configured) {
    return {
      sent: false,
      configured: false,
      reason: `Email delivery not configured. Missing: ${status.missingVars.join(', ')}.`,
    };
  }

  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const from = (process.env.EMAIL_FROM || '').trim();
  const envDefaultTo = (process.env.ADMIN_NOTIFICATION_EMAIL || '').trim();

  const recipients = Array.from(
    new Set(
      [payload.recipientEmail?.trim(), envDefaultTo]
        .filter((e): e is string => typeof e === 'string' && e.length > 0 && isValidEmailAddress(e))
        .map((e) => e.toLowerCase()),
    ),
  );

  if (recipients.length === 0) {
    return {
      sent: false,
      configured: true,
      reason: 'No valid recipient email address is configured.',
    };
  }

  const { subject, html, text } = buildSecurityEmailHtml(payload);

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject,
        html,
        text,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      return {
        sent: false,
        configured: true,
        reason: `Resend API rejected request (${response.status}): ${errorText.slice(0, 220)}`,
      };
    }

    const data = (await response.json()) as { id?: string };
    return {
      sent: true,
      configured: true,
      id: data.id,
    };
  } catch (err) {
    return {
      sent: false,
      configured: true,
      reason: err instanceof Error ? err.message : 'Network error calling Resend API.',
    };
  }
}
