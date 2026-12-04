import 'dotenv/config';

export async function sendEmail({ to, subject, html }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'Studyplan <onboarding@resend.dev>';

  if (!apiKey) {
    console.log(`\n[DEV EMAIL] To: ${to} | Subject: ${subject}\n${html.replace(/<[^>]+>/g, ' ').trim()}\n`);
    return { devMode: true };
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to, subject, html }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Email delivery failed: ${err}`);
  }
  return res.json();
}
