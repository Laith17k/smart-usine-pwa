// frontend/src/pages/LoginPage.jsx
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import authService from "../services/authService.js"; // ✅ import par défaut

const initialForm = { email: "", password: "" };

export default function LoginPage() {
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login: storeSession } = useAuth();

  const stateEmail = location.state?.email;

  useEffect(() => {
    if (stateEmail) setForm((prev) => ({ ...prev, email: stateEmail }));
  }, [stateEmail]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitting(true);
    console.log("[LoginPage] → submit start", { email: form.email });

    try {
      const data = await authService.login(form); // ✅ appel cohérent avec ton authService.js
      console.log("[LoginPage] → login response", data);

      // Cas 1 : le backend demande une vérification par code
      if (data.requiresCode) {
        const emailForState = data.email ?? form.email;
        toast.success(data.message ?? "Code de connexion envoyé.");
        console.log("[LoginPage] → navigate /login/verify-code", { email: emailForState });
        navigate("/login/verify-code", { replace: true, state: { email: emailForState } });
        return;
      }

      // Cas 2 : connexion directe (token + user)
      if (data.token && data.user) {
        storeSession(data.token, data.user);
        toast.success(data.message ?? "Connexion réussie !");
        console.log("[LoginPage] → navigate /dashboard");
        navigate("/dashboard", { replace: true });
        return;
      }

      throw new Error("Réponse inattendue du serveur d’authentification.");
    } catch (err) {
      console.error("[LoginPage] → error", err);
      toast.error(err.message ?? "Erreur lors de la connexion.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-wrapper">
      <section className="auth-panel">
        <h1>Connexion</h1>
        <p className="auth-subtitle">
          Accédez au contrôle en temps réel de votre usine intelligente.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Adresse e-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            placeholder="nom@entreprise.com"
            required
          />

          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            placeholder="********"
            required
          />

          <button type="submit" className="auth-submit" disabled={isSubmitting}>
            {isSubmitting ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="auth-helper">
          Pas encore de compte ? <Link to="/signup">Créer un compte</Link>
        </p>
      </section>
    </main>
  );
}
