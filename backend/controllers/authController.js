require('dotenv').config();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { sendMail } = require('../utils/mailer');

function generateToken(email) {
  const now = Math.floor(Date.now() / 1000);
  return jwt.sign({ email, iat: now, exp: now + 600 }, process.env.SECRET_KEY);
}

function decodeToken(token) {
  return jwt.verify(token, process.env.SECRET_KEY);
}

exports.signup = async (req, res) => {
  const { nom, prenom, email, password } = req.body;
  if (!nom || !prenom || !email || !password) {
    return res.status(400).json({ message: "Tous les champs sont requis." });
  }

  try {
    const { rows } = await pool.query("SELECT 1 FROM users WHERE email = $1", [email]);
    if (rows.length) {
      return res.status(409).json({ message: "Email déjà utilisé." });
    }

    const hashed = await bcrypt.hash(password, 10);
    await pool.query(
      `INSERT INTO users (nom, prenom, email, password, confirm)
       VALUES ($1, $2, $3, $4, false)`,
      [nom, prenom, email, hashed]
    );

    const token = generateToken(email);
    const link = `${req.protocol}://${req.get('host')}/confirm_account.html?token=${token}`;

    const htmlMessage = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Confirmation de votre compte</title>
</head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background-color:#f4f4f4;">
  <table width="100%" bgcolor="#f4f4f4" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center">
        <table width="600" bgcolor="#ffffff" cellpadding="20" cellspacing="0" style="margin-top:40px;border-radius:8px;">
          <tr>
            <td align="center" style="border-bottom:1px solid #dddddd;">
              <h1 style="margin:0;color:#333333;">MyDetectionApp</h1>
            </td>
          </tr>
          <tr>
            <td>
              <p style="font-size:16px;color:#333333;line-height:1.5;">
                Bonjour ${prenom} ${nom} ,
              </p>
              <p style="font-size:16px;color:#333333;line-height:1.5;">
                Merci de vous être inscrit(e) sur notre plateforme. Pour finaliser la création de votre compte, veuillez confirmer votre adresse email en cliquant sur le bouton ci-dessous :
              </p>
              <p style="text-align:center;margin:30px 0;">
                <a href="${link}"
                   style="background-color:#007bff;color:#ffffff;padding:12px 24px;text-decoration:none;font-size:16px;border-radius:4px;display:inline-block;">
                  Confirmer mon compte
                </a>
              </p>

              <p style="font-size:16px;color:#333333;line-height:1.5;">
                Si vous n’avez pas créé de compte, ignorez simplement cet email.
              </p>
              <p style="font-size:16px;color:#333333;line-height:1.5;">
                Bien cordialement,<br/>
                L’équipe MyDetectionApp
              </p>
            </td>
          </tr>
          <tr>
            <td align="center" style="font-size:12px;color:#999999;border-top:1px solid #dddddd;">
              <p style="margin:5px 0;">MyDetectionApp – Monastir</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    await sendMail(email, "Confirmez votre compte", htmlMessage);

    res.status(201).json({ message: "Compte créé. Veuillez vérifier votre email pour confirmer." });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};


exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email et mot de passe requis" });

  try {
    const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (!rows.length)
      return res.status(400).json({ message: "Email ou mot de passe invalide." });

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok)
      return res.status(400).json({ message: "Email ou mot de passe invalide." });
    if (!user.confirm)
      return res.status(403).json({ message: "Confirmez d’abord votre compte." });
    if (user.blocked)
      return res.status(403).json({ message: "Votre compte est bloqué." });

    res.status(200).json({
      message: "Connexion réussie",
      user: {
        id_user: user.id_user,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
        blocked: user.blocked
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

exports.confirmAccount = async (req, res) => {
  const token = req.query.token;
  if (!token) return res.status(400).json({ error: "Token manquant" });

  try {
    const { email } = decodeToken(token);
    await pool.query("UPDATE users SET confirm = TRUE WHERE email = $1", [email]);
    res.status(200).json({ message: "Compte confirmé !" });
  } catch (err) {
    console.error("Token error:", err);
    if (err.name === "TokenExpiredError")
      return res.status(400).json({ error: "Lien expiré" });
    res.status(400).json({ error: "Token invalide" });
  }
};
