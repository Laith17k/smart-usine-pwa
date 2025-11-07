import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../src/config/database.js"; // import DB

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const [existingUser] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existingUser.length > 0) return res.status(400).json({ message: "Cet email est déjà utilisé." });

    const hash = await bcrypt.hash(password, 10);
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await db.query(
      `INSERT INTO users (name, email, password, verification_code, verification_code_created_at, is_verified)
       VALUES (?, ?, ?, ?, NOW(), 0)`,
      [name, email, hash, code]
    );
    console.log(`[Register] Code de vérification pour ${email}: ${code}`);
    res.status(201).json({ message: "Inscription réussie. Un code de vérification a été envoyé à votre email.", email });
  } catch (err) {
    console.error("[Register] Erreur:", err);
    res.status(500).json({ message: "Erreur serveur lors de l'inscription." });
  }
});

router.post("/verify-code", async (req, res) => {
  try {
    const { email, code } = req.body;
    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    const user = users[0];
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé." });
    if (user.verification_code !== code) return res.status(400).json({ message: "Code invalide. Veuillez réessayer." });

    const age = Date.now() - new Date(user.verification_code_created_at).getTime();
    if (age > 15 * 60 * 1000) return res.status(400).json({ message: "Code expiré. Veuillez vous réinscrire." });

    await db.query("UPDATE users SET is_verified = 1, verification_code = NULL WHERE email = ?", [email]);
    console.log(`[VerifyCode] Compte vérifié: ${email}`);
    res.status(200).json({ message: "Compte vérifié avec succès. Vous pouvez maintenant vous connecter." });
  } catch (err) {
    console.error("[VerifyCode] Erreur:", err);
    res.status(500).json({ message: "Erreur serveur lors de la vérification." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    const user = rows[0];
    if (!user) return res.status(401).json({ message: "Identifiants incorrects." });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Identifiants incorrects." });
    if (!user.is_verified) return res.status(403).json({ message: "Compte non vérifié. Veuillez valider votre code OTP." });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || "super_secret_key", { expiresIn: "1h" });
    res.status(200).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error("[Login] Erreur:", err);
    res.status(500).json({ message: "Erreur serveur lors de la connexion." });
  }
});

// Rafraîchir le token JWT (utilisé par AuthContext côté frontend)
router.post("/refresh-token", async (req, res) => {
  try {
    // ⚠️ Pour simplifier : pas de vrai refresh, on vérifie juste si le serveur est dispo.
    // En production, tu générerais un nouveau JWT à partir d’un cookie ou token valide.
    res.status(200).json({ ok: true, message: "Token actualisé (mock)", refreshed: Date.now() });
  } catch (err) {
    console.error("[RefreshToken] Erreur:", err);
    res.status(500).json({ message: "Erreur lors du rafraîchissement du token." });
  }
});

export default router;
