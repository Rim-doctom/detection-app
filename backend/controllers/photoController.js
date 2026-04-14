const pool = require('../config/db');

// Enregistrement d'une photo avec URL relative
exports.uploadPhoto = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Aucun fichier reçu.' });
  }

  const { id_user, prediction, confidence, gps_name, gps_coordinates } = req.body;
  if (!id_user || !prediction || typeof confidence === 'undefined') {
    return res
      .status(400)
      .json({ message: 'Champs id_user, prediction et confidence requis.' });
  }

  const filename = req.file.filename;
  // URL relative pour stockage
  const url = `/uploads/${filename}`;
  const confFloat = parseFloat(confidence);

  try {
    await pool.query(
      `INSERT INTO photos
         (id_user, filename, url, prediction, confidence, gps_name, gps_coordinates)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [id_user, filename, url, prediction, confFloat, gps_name || null, gps_coordinates || null]
    );

    return res.status(200).json({
      message: 'Photo enregistrée.',
      filename,
      url,
      prediction,
      confidence: confFloat,
      gps_name,
      gps_coordinates,
    });
  } catch (err) {
    console.error('Erreur insertion photos :', err);
    return res.status(500).json({ message: 'Erreur serveur lors de l’insertion.' });
  }
};

// Récupération des photos d'un utilisateur avec URL complète
exports.getPhotos = async (req, res) => {
  const { id_user } = req.query;
  if (!id_user) {
    return res.status(400).json({ message: 'Paramètre id_user requis.' });
  }

  try {
    const { rows } = await pool.query(
      `SELECT id_photo, filename, url AS relative_url, prediction, confidence, gps_name, gps_coordinates, created_at
       FROM photos
       WHERE id_user = $1
       ORDER BY created_at DESC`,
      [id_user]
    );

    const host = req.get('host');
    const protocol = req.protocol;
    const photos = rows.map((row) => ({
      id_photo: row.id_photo,
      filename: row.filename,
      url: `${protocol}://${host}${row.relative_url}`,
      prediction: row.prediction,
      confidence: row.confidence,
      gps_name: row.gps_name,
      gps_coordinates: row.gps_coordinates,
      created_at: row.created_at,
    }));

    return res.status(200).json(photos);
  } catch (err) {
    console.error('Photos GET error :', err);
    return res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// Récupération de toutes les photos avec infos utilisateur et URL complète
exports.getAllPhotos = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT 
         photos.id_photo,
         photos.filename,
         photos.url AS relative_url,
         photos.prediction,
         photos.confidence,
         photos.gps_name,
         photos.gps_coordinates,
         photos.created_at,
         users.nom,
         users.prenom
       FROM photos
       JOIN users ON photos.id_user = users.id_user
       ORDER BY photos.created_at DESC`
    );

    // Reconstruction de l'URL complète
    const host = req.get('host');
    const protocol = req.protocol;
    const photosWithUsers = rows.map((row) => ({
      id_photo: row.id_photo,
      filename: row.filename,
      url: `${protocol}://${host}${row.relative_url}`,
      prediction: row.prediction,
      confidence: row.confidence,
      gps_name: row.gps_name,
      gps_coordinates: row.gps_coordinates,
      created_at: row.created_at,
      nom: row.nom,
      prenom: row.prenom,
    }));

    return res.status(200).json(photosWithUsers);
  } catch (err) {
    console.error('Photos ALL GET error :', err);
    return res.status(500).json({ message: 'Erreur serveur.' });
  }
};


exports.deletePhoto = async (req, res) => {
  const { id_photo } = req.params;   // ← req.params.id_photo est undefined
  if (!id_photo) {
    return res.status(400).json({ message: 'id_photo de la photo requis.' });
  }

  try {
    await pool.query(
      `DELETE FROM photos WHERE id_photo = $1`,
      [id_photo]
    );
    return res.status(200).json({ message: 'Photo supprimée.' });
  } catch (err) {
    console.error('Photo DELETE error :', err);
    return res
      .status(500)
      .json({ message: 'Erreur serveur lors de la suppression.' });
  }
};


