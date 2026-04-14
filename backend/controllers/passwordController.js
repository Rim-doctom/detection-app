const crypto = require('crypto');
const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { sendMail } = require('../utils/mailer');

exports.sendForgetPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: "Email requis." });
  }

  try {
    // On récupère l'id de l'utilisateur
    const { rows: userRows } = await pool.query(
      "SELECT id FROM users WHERE email = $1", [email]
    );
    if (!userRows.length) {
      return res.status(400).json({ message: "Utilisateur non trouvé." });
    }
    const userId = userRows[0].id;

    // Génération du token
    const token = crypto.randomBytes(20).toString("hex");
    const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    // On insère id_user au lieu de email
    await pool.query(
      `INSERT INTO password_reset_tokens (id_user, token, expires_at)
         VALUES ($1, $2, $3)`,
      [userId, token, expires]
    );

    // Envoi du mail…
    const link = `${req.protocol}://${req.get('host')}/reset_password.html?token=${token}`;
    // Template HTML professionnel
    const htmlMessage = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Réinitialisation de mot de passe</title>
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
                Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe. Ce lien expirera dans 5 minutes.
              </p>
              <p style="text-align:center;margin:30px 0;">
                <a href="${link}"
                   style="background-color:#007bff;color:#ffffff;padding:12px 24px;text-decoration:none;font-size:16px;border-radius:4px;display:inline-block;">
                  Réinitialiser mon mot de passe
                </a>
              </p>

              <p style="font-size:16px;color:#333333;line-height:1.5;">
                Si vous n’êtes pas à l’origine de cette demande, ignorez simplement cet e-mail.
              </p>
              <p style="font-size:16px;color:#333333;line-height:1.5;">
                Cordialement,<br/>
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

    await sendMail(email, "Réinitialisation de votre mot de passe", htmlMessage);

    res.status(200).json({ message: "Email de réinitialisation envoyé." });
  } catch (err) {
    console.error("sendForgetPassword error:", err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};


exports.resetPassword = async (req, res) => {
  const { token, password, confirmPassword } = req.body;
  if (!token || !password || !confirmPassword) {
    return res.status(400).json({ message: "Token et mot de passe requis." });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Les mots de passe ne correspondent pas." });
  }

  try {
    // On récupère id_user depuis la table des tokens
    const { rows } = await pool.query(
      "SELECT id_user, expires_at FROM password_reset_tokens WHERE token = $1",
      [token]
    );
    if (!rows.length) {
      return res.status(400).json({ message: "Token invalide." });
    }
    const { id_user: userId, expires_at: expiresAt } = rows[0];

    if (new Date() > new Date(expiresAt)) {
      return res.status(400).json({ message: "Token expiré." });
    }

    // Hash du nouveau mot de passe
    const hash = await bcrypt.hash(password, 10);
    // On met à jour l'utilisateur par son id
    await pool.query(
      "UPDATE users SET password = $1 WHERE id = $2",
      [hash, userId]
    );
    // On supprime le token
    await pool.query(
      "DELETE FROM password_reset_tokens WHERE token = $1",
      [token]
    );

    res.status(200).json({ message: "Mot de passe réinitialisé avec succès." });
  } catch (err) {
    console.error("resetPassword error:", err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

