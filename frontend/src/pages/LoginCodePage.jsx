import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import OtpInput from "../components/OtpInput.jsx";
import { useAuth } from "../context/AuthContext";
import {
  confirmLogin as confirmLoginCode,
  resendCode as resendLoginCode
} from "../services/authService.js";

const COOLDOWN_SECONDS = 30;

export default function LoginCodePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email ?? "";
  const { login: storeSession } = useAuth();

  const [code, setCode] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!email) {
      toast.error("Email introuvable. Merci de relancer la connexion.");
      navigate("/login", { replace: true });
    }
  }, [email, navigate]);

  useEffect(() => {
    if (!cooldown) {
      return undefined;
    }
    const id = setInterval(() => {
      setCooldown((value) => Math.max(value - 1, 0));
    }, 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email || isSubmitting) {
      return;
    }

    if (!/^\d{6}$/.test(code)) {
      toast.error("Le code doit contenir 6 chiffres.");
      return;
    }

    setSubmitting(true);
    console.log("[LoginCodePage] submit -> start", { email });

    try {
      const data = await confirmLoginCode({ email, code });
      toast.success(data.message ?? "Connexion confirmee.");
      storeSession(data.token, data.user);
      navigate("/dashboard", { replace: true });
      console.log("[LoginCodePage] submit -> navigate /dashboard");
    } catch (error) {
      console.error("[LoginCodePage] submit -> error", error);
      toast.error(error.message ?? "Code invalide ou expire.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown || !email) {
      return;
    }

    console.log("[LoginCodePage] resend -> start", { email });
    try {
      const data = await resendLoginCode({ email, purpose: "login" });
      toast.success(data.message ?? "Nouveau code envoye.");
      setCooldown(COOLDOWN_SECONDS);
    } catch (error) {
      console.error("[LoginCodePage] resend -> error", error);
      toast.error(error.message ?? "Impossible d'envoyer un nouveau code.");
    }
  };

  return (
    <main className="auth-wrapper">
      <section className="auth-panel">
        <h1>Code de connexion</h1>
        <p className="auth-subtitle">
          Saisissez le code recu par email pour acceder a votre tableau de bord Smart Usine.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} readOnly />

          <label>Code a 6 chiffres</label>
          <OtpInput length={6} value={code} onChange={setCode} disabled={isSubmitting || !email} />

          <button type="submit" className="auth-submit" disabled={isSubmitting || !email}>
            {isSubmitting ? "Verification..." : "Valider"}
          </button>
        </form>

        <div className="auth-actions">
          <button
            type="button"
            className="auth-link-primary"
            onClick={handleResend}
            disabled={cooldown > 0 || !email}
          >
            {cooldown > 0 ? `Renvoyer dans ${cooldown}s` : "Renvoyer le code"}
          </button>
        </div>

        <p className="auth-helper">
          Vous n'avez pas recu de code ? <Link to="/login">Revenir a la connexion</Link>
        </p>
      </section>
    </main>
  );
}
