import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";

export async function deliverBill(
  opts: {
    to: string;
    orderId: string;
    html: string;
    text: string;
  },
  sendEmail = true,
) {
  const dir = path.join(process.cwd(), "data", "bills");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${opts.orderId}.html`), opts.html, "utf8");

  if (!sendEmail || !process.env.SMTP_HOST || !process.env.SMTP_USER) return "saved" as const;

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS || "",
      },
    });
    await transporter.sendMail({
      from: process.env.BILL_FROM || process.env.SMTP_USER,
      to: opts.to,
      subject: `Your Dutta Cycle & Sons bill ${opts.orderId}`,
      text: opts.text,
      html: opts.html,
    });
    return "email" as const;
  } catch (error) {
    console.error("Bill email failed:", error);
    return "saved" as const;
  }
}
