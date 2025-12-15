import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  resendCode as resendVerificationCode,
  verifySignupCode
} from "../services/authService.js";

export default function VerifyCodePage() {
  const [code, setCode] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);
  const [isResending, setResending] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email ?? "";
  const infoMessage =
    location.state?.message ?? "Un code de vérification vous a été envoyé par e-mail.";

  useEffect(() => {
    if (!email) {
      toast.error("Adresse email manquante. Merci de recommencer l'inscription.");
      navigate("/signup", { replace: true });
    }
  }, [email, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email || isSubmitting || isResending) {
      return;
    }

    if (!/^\d{6}$/.test(code)) {
      toast.error("Le code doit contenir 6 chiffres.");
      return;
    }

    setSubmitting(true);
    console.log("[VerifyCodePage] submit -> start", { email });

    try {
      const result = await verifySignupCode({ email, code });
      toast.success(result?.message ?? "Compte verifie.");
      console.log("[VerifyCodePage] submit -> navigate /login");
      navigate("/login", { replace: true, state: { email } });
    } catch (error) {
      console.error("[VerifyCodePage] submit -> error", error);
      toast.error(error.message ?? "Code invalide ou expire.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email || isSubmitting || isResending) {
      return;
    }

    try {
      setResending(true);
      console.log("[VerifyCodePage] resend -> start", { email });
      const result = await resendVerificationCode({ email, purpose: "verification" });
      toast.success(result?.message ?? "Nouveau code envoye.");
    } catch (error) {
      console.error("[VerifyCodePage] resend -> error", error);
      toast.error(error.message ?? "Erreur lors de l'envoi du code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="verify-container">
      <h1>Vérification du compte</h1>
      <p className="verify-message">{infoMessage}</p>
      <p>
        Un code a été envoyé à : <strong>{email}</strong>
      </p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="code">Code de vérification</label>
        <input
          id="code"
          type="text"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Entrez votre code"
          maxLength={6}
          required
        />
        <button type="submit" disabled={isSubmitting || !email}>
          {isSubmitting ? "Vérification..." : "Vérifier"}
        </button>
      </form>

      <button
        type="button"
        className="auth-link-primary"
        onClick={handleResend}
        disabled={isSubmitting || isResending || !email}
      >
        Renvoyer le code
      </button>
    </div>
  );
}
