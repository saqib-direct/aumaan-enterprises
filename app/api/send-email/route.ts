import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // SMTP Transporter Setup
    const transporter = nodemailer.createTransport({
      service: "gmail", 
      auth: {
        user: process.env.SMTP_EMAIL, 
        pass: process.env.SMTP_PASSWORD, 
      },
    });

    // Email ka professional HTML Table design
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #1e3a8a; padding: 20px; text-align: center;">
          <h2 style="color: #ffffff; margin: 0;">New Advance Order Request</h2>
        </div>
        <div style="padding: 20px; background-color: #f8fafc;">
          <p style="color: #475569; margin-bottom: 20px;">You have received a new advance order from the Aumaan Enterprises website.</p>
          <table style="width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <tbody>
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 12px; font-weight: bold; color: #334155; width: 40%;">Customer Name</td>
                <td style="padding: 12px; color: #0f172a;">${body.name}</td>
              </tr>
              <tr style="border-bottom: 1px solid #e2e8f0; background-color: #f8fafc;">
                <td style="padding: 12px; font-weight: bold; color: #334155;">Phone / WhatsApp</td>
                <td style="padding: 12px; color: #0f172a;">${body.phone}</td>
              </tr>
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 12px; font-weight: bold; color: #334155;">Company</td>
                <td style="padding: 12px; color: #0f172a;">${body.company || "N/A"}</td>
              </tr>
              <tr style="border-bottom: 1px solid #e2e8f0; background-color: #f8fafc;">
                <td style="padding: 12px; font-weight: bold; color: #334155;">Grade / Article</td>
                <td style="padding: 12px; color: #0f172a;">${body.article}</td>
              </tr>
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 12px; font-weight: bold; color: #334155;">Thickness / Width</td>
                <td style="padding: 12px; color: #0f172a;">${body.thickness || "N/A"} / ${body.width || "N/A"}</td>
              </tr>
              <tr style="border-bottom: 1px solid #e2e8f0; background-color: #f8fafc;">
                <td style="padding: 12px; font-weight: bold; color: #334155;">Quantity</td>
                <td style="padding: 12px; color: #0f172a;">${body.qty}</td>
              </tr>
              <tr>
                <td style="padding: 12px; font-weight: bold; color: #334155;">Special Requirements</td>
                <td style="padding: 12px; color: #0f172a;">${body.note || "N/A"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Email Send Karein
    await transporter.sendMail({
      from: `"Aumaan Website" <${process.env.SMTP_EMAIL}>`,
      to: process.env.CLIENT_EMAIL, 
      subject: `New Advance Order: ${body.article} - ${body.name}`,
      html: htmlContent,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Email error:", error);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}