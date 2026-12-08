import nodemailer from 'nodemailer';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Handle contact form submissions by validating input and sending email via Gmail SMTP.
 */
export async function POST(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: 'Please send a valid JSON request.' }, { status: 400 });
  }

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return Response.json({ error: 'Please send a valid contact payload.' }, { status: 400 });
  }

  if (typeof input.website === 'string' && input.website.trim()) {
    return Response.json({ ok: true }, { status: 200 });
  }

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const message = typeof input.message === 'string' ? input.message.trim() : '';

  if (!name || name.length > 100) {
    return Response.json({ error: 'Please enter a valid name (up to 100 characters).' }, { status: 400 });
  }
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (!message || message.length > 5000) {
    return Response.json({ error: 'Please write a message (up to 5,000 characters).' }, { status: 400 });
  }

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();
  if (!gmailUser || !gmailPass) {
    console.error('Contact API: email transport is not configured.');
    return Response.json({ error: 'Unable to send your message right now. Please try again later.' }, { status: 500 });
  }

  const safeName = name.replace(/[\r\n]+/g, ' ');
  const safeEmail = email.replace(/[\r\n]+/g, '');

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailPass
      }
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${gmailUser}>`,
      to: gmailUser,
      replyTo: safeEmail,
      subject: `Portfolio inquiry from ${safeName}`,
      text: [
        'New message from your portfolio contact form:',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        '',
        'Message:',
        message
      ].join('\n')
    });

    return Response.json(
      { ok: true, message: 'Thanks for reaching out. Your message has been sent.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Contact API: failed to send email.', error?.code || error?.message || '');
    return Response.json(
      { error: 'Unable to send your message right now. Please try again later.' },
      { status: 500 }
    );
  }
}
