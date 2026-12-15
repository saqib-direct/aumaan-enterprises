import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import nodemailer from "nodemailer";

const ALLOWED_ADMIN_EMAILS = [
  "aumaanenterprises@gmail.com",
  "saqib.direct@gmail.com",
  process.env.CLIENT_EMAIL,
  process.env.SMTP_EMAIL,
].filter(Boolean) as string[];

async function sendOtpEmail(toEmail: string, otp: string) {
  const smtpUser = process.env.SMTP_EMAIL;
  const smtpPass = process.env.SMTP_PASSWORD;

  // 1. Try Nodemailer if SMTP env is configured
  if (smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: `"Aumaan Security" <${smtpUser}>`,
      to: toEmail,
      subject: "🔐 Admin Password Reset OTP — Aumaan Enterprises",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
          <div style="background: #0f172a; color: #fff; padding: 20px; text-align: center;">
            <h2 style="margin: 0;">Password Reset Code</h2>
          </div>
          <div style="padding: 24px; text-align: center;">
            <p style="color: #475569;">Use the following 6-digit verification code to reset your Admin Panel password:</p>
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1d4ed8; background: #eff6ff; padding: 14px; border-radius: 8px; margin: 20px 0;">
              ${otp}
            </div>
            <p style="color: #94a3b8; font-size: 12px;">This code is valid for 10 minutes. If you did not request this, ignore this email.</p>
          </div>
        </div>
      `,
    });
    return true;
  }

  // 2. Fallback: FormSubmit AJAX
  const res = await fetch(`https://formsubmit.co/ajax/${toEmail}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      _subject: "🔐 Admin Password Reset OTP — Aumaan Enterprises",
      _template: "table",
      _captcha: "false",
      "Verification Code (OTP)": otp,
      "Validity": "10 Minutes",
    }),
  });
  return res.ok;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = body.action;

    // ACTION 1: Request OTP
    if (action === "request_otp") {
      const email = String(body.email || "").trim().toLowerCase();
      if (!ALLOWED_ADMIN_EMAILS.map(e => e.toLowerCase()).includes(email)) {
        return NextResponse.json(
          { error: "This email is not authorized as an Admin email." },
          { status: 403 }
        );
      }

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiry = Date.now() + 10 * 60 * 1000; // 10 minutes

      await prisma.setting.upsert({
        where: { key: "reset_otp" },
        update: { value: otp },
        create: { key: "reset_otp", value: otp },
      });
      await prisma.setting.upsert({
        where: { key: "reset_otp_expiry" },
        update: { value: String(expiry) },
        create: { key: "reset_otp_expiry", value: String(expiry) },
      });

      const sent = await sendOtpEmail(email, otp);
      if (!sent) {
        return NextResponse.json({ error: "Failed to send OTP email." }, { status: 500 });
      }

      return NextResponse.json({ ok: true, message: "OTP sent to your admin email." });
    }

    // ACTION 2: Verify OTP & Reset Password
    if (action === "reset_password") {
      const { otp, newPassword, newUsername } = body;

      if (!newPassword || String(newPassword).length < 6) {
        return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
      }

      const savedOtp = await prisma.setting.findUnique({ where: { key: "reset_otp" } });
      const savedExpiry = await prisma.setting.findUnique({ where: { key: "reset_otp_expiry" } });

      if (!savedOtp || savedOtp.value !== String(otp).trim()) {
        return NextResponse.json({ error: "Invalid OTP code." }, { status: 400 });
      }

      if (!savedExpiry || Date.now() > Number(savedExpiry.value)) {
        return NextResponse.json({ error: "OTP has expired. Please request a new code." }, { status: 400 });
      }

      // Update Password in DB
      await prisma.setting.upsert({
        where: { key: "admin_password" },
        update: { value: String(newPassword) },
        create: { key: "admin_password", value: String(newPassword) },
      });

      // Optional: Update Username if provided
      if (newUsername && String(newUsername).trim().length >= 3) {
        await prisma.setting.upsert({
          where: { key: "admin_username" },
          update: { value: String(newUsername).trim() },
          create: { key: "admin_username", value: String(newUsername).trim() },
        });
      }

      // Clear OTP
      await prisma.setting.deleteMany({ where: { key: { in: ["reset_otp", "reset_otp_expiry"] } } });

      return NextResponse.json({ ok: true, message: "Password reset successfully! You can now sign in." });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Request failed" }, { status: 500 });
  }
}