import nodeMailer from "nodemailer";
import { Resend } from "resend";

export const sendEmail = async (options) => {
  
  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || "E-Cart <onboarding@resend.dev>",

      to: options.email,
      subject: options.subject,
      text: options.message,
    });

    if (error) {
      console.error("RESEND ERROR:", error);
      throw new Error(error.message || "Email delivery failed");
    }

    console.log("EMAIL SENT SUCCESSFULLY:", data.id);
    return data;
  }

  // Local development: continue using Gmail SMTP
  const transporter = nodeMailer.createTransport({
    service: process.env.SMTP_SERVICE,
    auth: {
      user: process.env.SMTP_MAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  const info = await transporter.sendMail({
    from: process.env.SMTP_MAIL,
    to: options.email,
    subject: options.subject,
    text: options.message,
  });

  return info;
};
