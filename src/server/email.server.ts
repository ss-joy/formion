import { createTransport } from "nodemailer";

type Email = { to: string; subject: string; text: string };

/** Sends an email through SMTP_URL. A failure is logged and never thrown. */
export async function sendEmail(email: Email) {
  const { SMTP_URL, EMAIL_FROM, NODE_ENV } = process.env;

  if (!SMTP_URL) {
    // Never print it in production, because whoever has the link can use it
    if (NODE_ENV === "production") {
      console.error("Email not sent: SMTP_URL is missing.");
    } else {
      console.log(`Email to ${email.to}: ${email.subject}\n\n${email.text}\n`);
    }
    return;
  }

  try {
    await createTransport(SMTP_URL).sendMail({ from: EMAIL_FROM, ...email });
  } catch (error) {
    console.error("Email not sent:", error);
  }
}
