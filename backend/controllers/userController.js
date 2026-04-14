const pool = require('../config/db');

exports.getAllUsers = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT 
         id_user,
         nom,
         prenom,
         email,
         role,
         confirm,
         blocked
       FROM users`
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error("Users error:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

exports.updateUser = async (req, res) => {
  const { id_user } = req.params;
  if (!id_user) {
    return res
      .status(400)
      .json({ message: 'Identifiant utilisateur manquant.' });
  }

  const {
    nom = null,
    prenom = null,
    email = null,
    role = null,
    confirm = null,
    blocked = null,
  } = req.body;

  // Exemple de validation minimale
  if (email !== null && !email.includes('@')) {
    return res
      .status(400)
      .json({ message: 'Email invalide.' });
  }

  try {
    await pool.query(
      `UPDATE users
         SET nom     = COALESCE($1, nom),
             prenom  = COALESCE($2, prenom),
             email   = COALESCE($3, email),
             role    = COALESCE($4, role),
             confirm = COALESCE($5, confirm),
             blocked = COALESCE($6, blocked)
       WHERE id_user = $7`,
      [nom, prenom, email, role, confirm, blocked, id_user]
    );
    res
      .status(200)
      .json({ message: 'Utilisateur mis à jour avec succès.' });
  } catch (err) {
    console.error("Update error:", err);
    res
      .status(500)
      .json({ message: 'Erreur serveur lors de la mise à jour.' });
  }
};


// Delete user
exports.deleteUser = async (req, res) => {
  const { id_user } = req.params;
  try {
    await pool.query("DELETE FROM users WHERE id_user = $1", [id_user]);
    res.status(200).json({ message: 'Utilisateur supprimé' });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ message: "Erreur lors de la suppression" });
  }
};

// Add new user
exports.addUser = async (req, res) => {
  const { nom, prenom, email, password, role } = req.body;
  try {
    const hashedPassword = await require('bcrypt').hash(password, 10);
    await pool.query(
      `INSERT INTO users (
         nom,
         prenom,
         email,
         password,
         role,
         confirm,
         blocked
       ) VALUES ($1, $2, $3, $4, $5, true, false)`,
      [nom, prenom, email, hashedPassword, role]
    );
    res.status(201).json({ message: 'Utilisateur ajouté' });
  } catch (err) {
    console.error("Add error:", err);
    res.status(500).json({ message: "Erreur lors de l'ajout" });
  }
};
exports.getUserById = async (req, res) => {
  const { id_user } = req.params;
  try {
    const { rows } = await pool.query(
      `SELECT id_user, nom, prenom, email, role, confirm, blocked
         FROM users WHERE id_user = $1`,
      [id_user]
    );
    if (!rows.length) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }
    res.status(200).json(rows[0]);
  } catch (err) {
    console.error("getUserById error:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

 

 