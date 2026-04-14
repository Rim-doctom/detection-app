const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const { uploadPhoto, getPhotos, deletePhoto, getAllPhotos } = require('../controllers/photoController');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "../uploads")),
  filename: (req, file, cb) => {
    const slug = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, slug + path.extname(file.originalname));
  }
});
const upload = multer({ storage });
router.get('/photos/all', getAllPhotos);

router.post('/uploads', upload.single('file'), uploadPhoto);
router.get('/photos', getPhotos);
router.delete('/photos/:id_photo', deletePhoto);

module.exports = router;
