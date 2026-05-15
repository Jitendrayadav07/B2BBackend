const nodemailer = require("nodemailer");

let transporterPromise = null;

/**
 * Lazily creates a Nodemailer transporter. Config priority:
 *   1. EMAIL_SERVICE (e.g. "GMAIL")   → use Nodemailer's service shortcut
 *   2. SMTP_HOST                       → explicit SMTP host/port/auth
 *   3. neither                         → Ethereal test SMTP (dev preview URLs)
 *
 * Returns the transporter plus a sender override (Gmail rewrites the From
 * header to match the authenticated user, so we surface that for accuracy).
 */
function getTransporter() {
  if (transporterPromise) return transporterPromise;

  // Strip whitespace from app passwords — Gmail shows them as "abcd efgh ijkl mnop"
  // and users copy them verbatim. Nodemailer needs the raw 16-char string.
  const emailPass = (process.env.EMAIL_PASSWORD || "").replace(/\s+/g, "");
  const emailUser = process.env.EMAIL_USERNAME;
  const emailService = process.env.EMAIL_SERVICE;

  if (emailService && emailUser && emailPass) {
    const t = nodemailer.createTransport({
      service: emailService.toLowerCase(),
      auth: { user: emailUser, pass: emailPass },
    });
    console.log(`[mailer] Using ${emailService} via ${emailUser}`);
    transporterPromise = Promise.resolve({
      transporter: t,
      ethereal: false,
      // Gmail rewrites the envelope From to the auth user — surface that so
      // the controller can set Reply-To etc. correctly.
      forceFromEmail: emailUser,
    });
    return transporterPromise;
  }

  if (process.env.SMTP_HOST) {
    const t = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
    transporterPromise = Promise.resolve({
      transporter: t,
      ethereal: false,
      forceFromEmail: null,
    });
    return transporterPromise;
  }

  console.log("[mailer] No SMTP configured — using Ethereal test SMTP. Preview URLs will be logged for each send.");
  transporterPromise = nodemailer.createTestAccount().then((acc) => {
    const t = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: { user: acc.user, pass: acc.pass },
    });
    console.log(`[mailer] Ethereal account ready: ${acc.user}`);
    return { transporter: t, ethereal: true, forceFromEmail: null };
  });
  return transporterPromise;
}

function renderTemplate(template, contact) {
  if (!template) return "";
  const vars = {
    name: contact.name || "",
    first_name: contact.first_name || (contact.name || "").split(" ")[0] || "",
    last_name: contact.last_name || "",
    email: contact.email || "",
    company: contact.company || "",
    domain: contact.domain || "",
    job_title: contact.job_title || "",
    job_department: contact.job_department || "",
    country: contact.country || "",
    city: contact.city || "",
    industry: contact.industry || "",
    unsubscribe: "#unsubscribe",
  };
  return String(template).replace(/\{\{\s*(\w+)\s*\}\}/g, (_match, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : ""
  );
}

/**
 * Send a campaign to a list of contacts. Batches sends 10 at a time to avoid
 * hammering SMTP. Returns aggregate counts plus Ethereal preview URLs (in dev).
 */
async function sendCampaign({ campaign, contacts }) {
  if (!campaign?.content_html) {
    return { sent: 0, failed: 0, previews: [], skipped: contacts.length, reason: "EMPTY_CONTENT" };
  }
  if (!Array.isArray(contacts) || contacts.length === 0) {
    return { sent: 0, failed: 0, previews: [], skipped: 0, reason: "NO_RECIPIENTS" };
  }

  const { transporter, ethereal, forceFromEmail } = await getTransporter();
  // Gmail (and most providers using app-password auth) rewrite the From header
  // to match the authenticated mailbox. Use the auth user as the From email
  // when we have one, and put the campaign's stated sender_email in Reply-To.
  const fromAddr = forceFromEmail || process.env.SMTP_FROM || campaign.sender_email;
  const from = `"${campaign.sender_name}" <${fromAddr}>`;
  const replyTo =
    forceFromEmail && campaign.sender_email && campaign.sender_email !== forceFromEmail
      ? campaign.sender_email
      : undefined;

  let sent = 0;
  let failed = 0;
  const previews = [];
  const errors = [];

  const BATCH = 10;
  for (let i = 0; i < contacts.length; i += BATCH) {
    const batch = contacts.slice(i, i + BATCH);
    const results = await Promise.allSettled(
      batch.map((c) =>
        transporter.sendMail({
          from,
          to: c.email,
          replyTo,
          subject: renderTemplate(campaign.subject, c),
          html: renderTemplate(campaign.content_html, c),
        })
      )
    );
    for (let j = 0; j < results.length; j++) {
      const r = results[j];
      if (r.status === "fulfilled") {
        sent += 1;
        if (ethereal) {
          const url = nodemailer.getTestMessageUrl(r.value);
          if (url) previews.push({ to: batch[j].email, url });
        }
      } else {
        failed += 1;
        errors.push({ to: batch[j].email, message: r.reason?.message || String(r.reason) });
      }
    }
  }

  return { sent, failed, previews, errors, ethereal };
}

module.exports = { sendCampaign, renderTemplate, getTransporter };
