import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

const SUPPORT_EMAIL = "tvetoneresources@gmail.com";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();
    const honeypot = String(body.website || "").trim();

    // Quietly accept bot submissions without sending mail.
    if (honeypot) return NextResponse.json({ success: true });
    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "Complete all required fields." }, { status: 400 });
    }
    if (name.length > 120 || subject.length > 160 || message.length > 5000) {
      return NextResponse.json({ error: "Your message is too long. Please shorten it and try again." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    const smtpUser = process.env.GMAIL_SMTP_USER;
    const appPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
    if (!smtpUser || !appPassword) {
      console.error("Contributor contact mail is not configured: missing Gmail SMTP environment variables.");
      return NextResponse.json({ error: "The contact service is not configured yet. Please email tvetoneresources@gmail.com directly." }, { status: 503 });
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: smtpUser, pass: appPassword },
    });

    await transporter.sendMail({
      from: `TVETOne Contributor Support <${smtpUser}>`,
      to: SUPPORT_EMAIL,
      replyTo: { name, address: email },
      subject: `[Contributor Support] ${subject}`,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
    });

    return NextResponse.json({ success: true, message: "Your message has been sent to TVETOne Support." });
  } catch (error) {
    console.error("Contributor contact email failed:", error);
    return NextResponse.json({ error: "We could not send your message. Please try again or email tvetoneresources@gmail.com." }, { status: 500 });
  }
}
