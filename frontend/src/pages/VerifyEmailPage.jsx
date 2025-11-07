import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:3001").replace(/\/+$/, "");

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [status, setStatus] = useState({
    state: "loading",
    message: "Verification en cours."
  });

  useEffect(() => {
    const verify = async () => {
      console.log("[VerifyEmailPage] verify -> start");
      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/verify/${token}`, {
          credentials: "include"
        });
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.message ?? "Echec de la verification.");
        }

        setStatus({ state: "success", message: data?.message ?? "Compte verifie." });
      } catch (error) {
        console.error("[VerifyEmailPage] verify -> error", error);
        setStatus({ state: "error", message: error.message ?? "Echec de la verification." });
      }
    };

    if (token) {
      verify();
    } else {
      setStatus({ state: "error", message: "Token manquant." });
    }
  }, [token]);

  const messageClass =
    status.state === "success"
      ? "auth-message auth-message--success"
      : status.state === "error"
      ? "auth-message auth-message--error"
      : "auth-message";

  return (
    <main className="auth-wrapper">
      <section className="auth-panel">
        <h1>Verification du compte</h1>
        <p className={messageClass}>{status.message}</p>

        <div className="auth-actions">
          <Link className="auth-link-primary" to="/login">
            Retour a la connexion
          </Link>
        </div>
      </section>
    </main>
  );
}
