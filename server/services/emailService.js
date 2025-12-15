import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const {
  MAIL_USER,
  MAIL_PASS,
  MAIL_HOST,
  MAIL_PORT,
  MAIL_SECURE,
  MAIL_SERVICE,
  MAIL_FROM,
} = process.env;

const port = Number(MAIL_PORT ?? 587);
const secure = typeof MAIL_SECURE === "string" ? MAIL_SECURE === "true" : port === 465;

const baseTransportConfig = MAIL_SERVICE
  ? { service: MAIL_SERVICE }
  : {
      host: MAIL_HOST || "smtp.gmail.com",
      port,
      secure,
    };

const transportAuth =
  MAIL_USER && MAIL_PASS
    ? {
        auth: {
          user: MAIL_USER,
          pass: MAIL_PASS,
        },
      }
    : {};

const transporter = nodemailer.createTransport({
  ...baseTransportConfig,
  ...transportAuth,
});

export async function sendVerificationEmail({ to, code }) {
  if (!MAIL_USER || !MAIL_PASS) {
    throw new Error("Configuration e-mail manquante (MAIL_USER / MAIL_PASS)");
  }

  const html = `
    <p>Bonjour,</p>
    <p>Voici votre code de vérification Smart Usine :</p>
    <p style="font-size: 24px; letter-spacing: 4px;"><strong>${code}</strong></p>
    <p>Ce code expire dans 10 minutes.</p>
    <p style="font-size: 12px; color: #666;">krkw lkjo igrt isbj</p>
    <p>— Équipe Smart Usine</p>
  `;

  const mailOptions = {
    from: MAIL_FROM || `Smart Usine <${MAIL_USER}>`,
    to,
    subject: "Code de vérification Smart Usine",
    text: `Votre code de vérification est ${code}. Il expire dans 10 minutes. krkw lkjo igrt isbj`,
    html,
  };

  await transporter.sendMail(mailOptions);
}
