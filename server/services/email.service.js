import { Resend } from 'resend';

const getClientUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');

const getFromAddress = () => process.env.FROM_EMAIL || 'GrowO <onboarding@resend.dev>';

// Escape dynamic user strings before embedding inside HTML templates (prevents HTML injection)
const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Shared branded HTML wrapper matching GrowO's Ink (#02101D) + Forest/Green/Lime identity
const buildEmailLayout = ({ previewText, heading, bodyHtml, ctaLabel, ctaUrl, footerNote }) => `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(heading)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F4F7F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#02101D;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(previewText)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F4F7F5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E5EAE7;">
            <!-- Header -->
            <tr>
              <td style="background-color:#02101D;padding:28px 32px;text-align:left;">
                <span style="display:inline-block;font-size:22px;font-weight:800;letter-spacing:-0.02em;color:#FFFFFF;">
                  Grow<span style="color:#98CE3F;">O</span>
                </span>
                <p style="margin:6px 0 0;font-size:12px;color:#94A3B8;letter-spacing:0.02em;">
                  Grow every day. Go every day.
                </p>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;font-weight:700;color:#02101D;">
                  ${escapeHtml(heading)}
                </h1>
                <div style="font-size:15px;line-height:1.65;color:#334155;">
                  ${bodyHtml}
                </div>

                ${
                  ctaLabel && ctaUrl
                    ? `
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:28px 0 20px;">
                  <tr>
                    <td style="border-radius:12px;background-color:#10783A;">
                      <a href="${ctaUrl}" target="_blank" rel="noopener noreferrer"
                        style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:12px;">
                        ${escapeHtml(ctaLabel)}
                      </a>
                    </td>
                  </tr>
                </table>
                `
                    : ''
                }

                ${
                  footerNote
                    ? `<p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#64748B;">${footerNote}</p>`
                    : ''
                }
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#FAFAFA;border-top:1px solid #EEF2F0;padding:20px 32px;font-size:12px;color:#707782;">
                You received this transactional email because of your account activity on
                <a href="${getClientUrl()}" style="color:#10783A;text-decoration:none;font-weight:600;">GrowO</a>.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

const sendEmail = async ({ to, subject, html, text }) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV !== 'test') {
      console.warn('Email skipped: RESEND_API_KEY is not configured.');
    }
    return { sent: false, reason: 'missing_api_key' };
  }

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: getFromAddress(),
    to: [to],
    subject,
    html,
    text,
  });

  if (error) {
    console.error('Resend email error:', error.message || 'Failed to send email');
    return { sent: false, error: error.message };
  }

  return { sent: true, id: data?.id };
};

export const sendWelcomeEmail = async ({ email, name }) => {
  const clientUrl = getClientUrl();
  const safeName = escapeHtml(name || 'Builder');
  const dashboardUrl = `${clientUrl}/dashboard`;

  const html = buildEmailLayout({
    previewText: 'Welcome to GrowO - build consistent developer habits with AI.',
    heading: `Welcome to GrowO, ${name || 'Builder'}!`,
    bodyHtml: `
      <p style="margin:0 0 14px;">Hi ${safeName},</p>
      <p style="margin:0 0 14px;">
        Your GrowO workspace is ready. Here is how to get momentum in your first 2 minutes:
      </p>
      <ul style="margin:0 0 14px;padding-left:20px;">
        <li style="margin-bottom:8px;"><strong>Start fast:</strong> Pick from 1-click Developer Starter Templates (Coding, Deep Work, System Design, Health).</li>
        <li style="margin-bottom:8px;"><strong>Track streaks like commits:</strong> Watch your 7-row contribution heatmap fill up every day.</li>
        <li style="margin-bottom:0;"><strong>Reflect & improve:</strong> Add quick mood &amp; reflection notes so your AI Coach spots patterns in your week.</li>
      </ul>
    `,
    ctaLabel: 'Open Your Dashboard',
    ctaUrl: dashboardUrl,
    footerNote: 'Consistency beats intensity. Ship one small win today.',
  });

  const text = [
    `Welcome to GrowO, ${name || 'Builder'}!`,
    '',
    'Your GrowO workspace is ready. Get momentum in 2 minutes:',
    '- Pick from 1-click Developer Starter Templates on your dashboard.',
    '- Check in daily to grow your 7-row contribution heatmap.',
    '- Add optional mood & reflection notes for personalized AI coaching.',
    '',
    `Open your dashboard: ${dashboardUrl}`,
    '',
    'Grow every day. Go every day.',
  ].join('\n');

  return sendEmail({
    to: email,
    subject: 'Welcome to GrowO - Grow every day. Go every day.',
    html,
    text,
  });
};

export const sendPasswordResetEmail = async ({ email, name, resetToken }) => {
  const clientUrl = getClientUrl();
  const safeName = escapeHtml(name || 'there');
  const resetUrl = `${clientUrl}/reset-password/${encodeURIComponent(resetToken)}`;

  const html = buildEmailLayout({
    previewText: 'Reset your GrowO password (link expires in 30 minutes).',
    heading: 'Reset your GrowO password',
    bodyHtml: `
      <p style="margin:0 0 14px;">Hi ${safeName},</p>
      <p style="margin:0 0 14px;">
        We received a request to reset the password for your GrowO account. Click the button below to choose a new password.
      </p>
      <p style="margin:0;">
        This link expires in <strong>30 minutes</strong> and can only be used once.
      </p>
    `,
    ctaLabel: 'Reset Password',
    ctaUrl: resetUrl,
    footerNote: `If the button does not work, copy and paste this URL into your browser:<br /><a href="${resetUrl}" style="color:#10783A;word-break:break-all;">${escapeHtml(resetUrl)}</a><br /><br />If you did not request a password reset, you can safely ignore this email - your password will stay unchanged.`,
  });

  const text = [
    `Hi ${name || 'there'},`,
    '',
    'We received a request to reset the password for your GrowO account.',
    'Use the link below to choose a new password (expires in 30 minutes, single-use):',
    '',
    resetUrl,
    '',
    'If you did not request a password reset, you can safely ignore this email.',
  ].join('\n');

  return sendEmail({
    to: email,
    subject: 'Reset your GrowO password',
    html,
    text,
  });
};
