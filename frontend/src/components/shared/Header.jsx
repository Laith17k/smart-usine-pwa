import React from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Bell, Factory, LogOut } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "../../context/AuthContext";

export default function Header({ title = "Smart Usine" }) {
  const { isLoggedIn, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    console.log("[Header] logout -> start");
    try {
      await logout();
      toast.success("Deconnexion reussie.");
    } catch (error) {
      console.error("[Header] logout -> error", error);
      toast.error(error.message ?? "Erreur lors de la deconnexion.");
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="header">
      <div className="header__bar">
        <Link to="/" className="header__brand">
          <span className="brand-dot" aria-hidden="true" />
          <Factory size={18} />
          <span>{title}</span>
          <span className="badge">Suite PWA</span>
        </Link>
        <div className="header__actions">
          {isLoggedIn && (
            <button
              className="btn btn--ghost"
              type="button"
              onClick={() => alert("Notifications activees (demonstration)")}
            >
              <Bell size={18} /> Notifications
            </button>
          )}
          <ThemeToggle />
          {isLoggedIn ? (
            <div className="header__session">
              <span className="header__user">{user?.name || "Utilisateur"}</span>
              <button type="button" className="btn btn--ghost" onClick={handleLogout}>
                <LogOut size={18} /> Deconnexion
              </button>
            </div>
          ) : (
            <Link className="btn" to="/login">
              Connexion
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
