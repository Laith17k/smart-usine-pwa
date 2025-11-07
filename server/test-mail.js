import "dotenv/config";
import { sendOtpEmail } from "./src/services/mail.service.js";

const recipient = "laith17k@gmail.com";
const fakeCode = "123456";

sendOtpEmail({ to: recipient, code: fakeCode, purpose: "verification" })
  .then(() => console.log("Email envoyé avec succès"))
  .catch((err) => console.error("Erreur :", err));
