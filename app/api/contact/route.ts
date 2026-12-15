import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

/*
 * Contact form API route: emails each message to you through Gmail SMTP.
 *
 * Required env variables (.env.local locally, Netlify env vars in production):
 *   GMAIL_USER          the Gmail address that sends AND receives the messages
 *   GMAIL_APP_PASSWORD  a Gmail app password for that account
 *
 * To get an app password:
 *   1. Turn on 2-Step Verification for the Gmail account
 *   2. Go to https://myaccount.google.com/apppasswords and create one
 *   3. Paste the 16-character password in without spaces
 */

const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Remove line breaks so values can't inject extra email headers
const singleLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real visitors never see this field. Pretend it worked so bots
  // don't learn they were caught.
  if (body["bot-field"]) {
    return NextResponse.json({ success: true });
  }

  const name = typeof body.name === "string" ? singleLine(body.name) : "";
  const email = typeof body.email === "string" ? singleLine(body.email) : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "All fields are required." },
      { status: 400 },
    );
  }

  if (
    name.length > MAX_NAME_LENGTH ||
    email.length > MAX_EMAIL_LENGTH ||
    message.length > MAX_MESSAGE_LENGTH ||
    !EMAIL_PATTERN.test(email)
  ) {
    return NextResponse.json(
      { error: "Please check your details and try again." },
      { status: 400 },
    );
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    console.error("Contact form error: GMAIL_USER or GMAIL_APP_PASSWORD is not set.");
    return NextResponse.json(
      { error: "Failed to send message." },
      { status: 500 },
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"Portfolio contact form" <${user}>`,
      to: user,
      replyTo: { name, address: email },
      subject: `Portfolio contact from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Failed to send message." },
      { status: 500 },
    );
  }
}
