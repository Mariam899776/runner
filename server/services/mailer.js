import nodemailer from 'nodemailer';

let transport = null;

export function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransport() {
  if (transport) return transport;
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transport;
}

/**
 * Sends when SMTP is configured. Without SMTP it logs and returns skipped,
 * so nothing claims an email went out when it did not.
 */
export async function sendMail({ to, subject, text, html }) {
  if (!mailConfigured()) {
    console.info(`[mail] skipped (SMTP not configured): ${subject} -> ${to}`);
    return { sent: false, reason: 'not_configured' };
  }
  try {
    await getTransport().sendMail({
      from: process.env.MAIL_FROM || 'RUNNER <no-reply@runner.example>',
      to, subject, text, html,
    });
    return { sent: true };
  } catch (err) {
    console.error('[mail] send failed:', err.message);
    return { sent: false, reason: 'send_failed' };
  }
}

export const orderConfirmation = (order) => ({
  subject: `RUNNER order ${order.orderNumber} confirmed`,
  text: [
    `Thanks for the order, ${order.customer.name}.`,
    '',
    ...order.items.map((i) => `${i.qty} x ${i.name} (${i.color}, size ${i.size})`),
    '',
    `Total: $${(order.total / 100).toFixed(2)}`,
    `Track it any time with your order number and email at /track.`,
  ].join('\n'),
});

export const resetEmail = (token) => ({
  subject: 'Reset your RUNNER password',
  text: `Use this link within an hour to set a new password: /reset-password?token=${token}`,
});
