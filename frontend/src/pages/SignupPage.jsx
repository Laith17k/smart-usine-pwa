// frontend/src/pages/SignupPage.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import authService from "../services/authService.js"; // ✅ import cohérent avec ton export default

const initialForm = { name: "", email: "", password: "" };

export default function SignupPage() {
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitting(true);
    console.log("[SignupPage] → submit start", { email: form.email });

    try {
      const result = await authService.register(form); // ✅ appel cohérent
      const emailForState = result?.email ?? form.email;
      toast.success(result?.message ?? "Inscription réussie !");
      console.log("[SignupPage] → navigate /verify-code", { email: emailForState });

      navigate("/verify-code", { replace: true, state: { email: emailForState } });
    } catch (err) {
      console.error("[SignupPage] → error", err);
      toast.error(err.message ?? "Erreur lors de l’inscription.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <h1>Créer un compte</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Nom complet</label>
        <input
          id="name"
          name="name"
          value={form.name}
          onChange={handleChange}
          autoComplete="name"
          required
        />

        <label htmlFor="email">Adresse e-mail</label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          required
        />

        <label htmlFor="password">Mot de passe</label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
          required
        />

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Inscription en cours..." : "S’inscrire"}
        </button>
      </form>

      <p>
        Déjà un compte ? <Link to="/login">Se connecter</Link>
      </p>
    </div>
  );
}
