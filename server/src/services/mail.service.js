import nodemailer from "nodemailer";
import dotenv from "dotenv";
import logger from "../utils/logger.js";

dotenv.config();

const {
  MAIL_USER,
  MAIL_PASS,
  MAIL_FROM
} = process.env;

if (!MAIL_USER || !MAIL_PASS) {
  throw new Error("[mail] MAIL_USER et MAIL_PASS sont requis");
}

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: MAIL_USER,
    pass: MAIL_PASS
  }
});

const defaultFrom = MAIL_FROM || MAIL_USER;

const buildEmailTemplate = ({ purpose, code }) => {
  if ((purpose === "verification" || purpose === "login") && !code) {
    throw new Error(`[mail] Un code est requis pour le template "${purpose}".`);
  }

  if (purpose === "verification") {
    return {
      subject: "Votre code de vérification Smart Usine",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #1f2933;">
          <h2 style="color: #2563eb;">Bienvenue sur Smart Usine</h2>
          <p>Merci d'avoir créé un compte. Pour activer votre accès, saisissez le code suivant&nbsp;:</p>
          <p style="font-size: 28px; letter-spacing: 10px; font-weight: bold; color: #1f2933; margin: 24px 0;">
            ${code}
          </p>
          <p>Ce code expire dans 10 minutes. Si vous n'êtes pas à l'origine de cette inscription, vous pouvez ignorer cet email.</p>
          <p style="margin-top: 32px;">À très vite,<br/>L'équipe Smart Usine</p>
        </div>
      `
    };
  }

  return {
    subject: "Code de connexion Smart Usine",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #1f2933;">
        <h2 style="color: #2563eb;">Connexion sécurisée</h2>
        <p>Utilisez le code ci-dessous pour finaliser votre connexion&nbsp;:</p>
        <p style="font-size: 28px; letter-spacing: 10px; font-weight: bold; color: #1f2933; margin: 24px 0;">
          ${code}
        </p>
        <p>Si vous n'avez pas demandé d'accès, ignorez simplement cet email.</p>
        <p style="margin-top: 32px;">L'équipe Smart Usine</p>
      </div>
    `
  };
};

export const sendOtpEmail = async ({ to, code, purpose = "verification" }) => {
  const { subject, html } = buildEmailTemplate({ purpose, code });

  await transporter.sendMail({
    from: defaultFrom,
    to,
    subject,
    html
  });

  logger.info(`[mail] Email "${purpose}" envoyé à ${to}`);
  console.log(`[mail] Email "${purpose}" envoyé à ${to}`);
};
