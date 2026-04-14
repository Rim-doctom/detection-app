require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const path      = require('path');

const authRoutes     = require('./routes/authRoutes');
const passwordRoutes = require('./routes/passwordRoutes');
const userRoutes     = require('./routes/userRoutes');
const photoRoutes    = require('./routes/photoRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// servir fichiers statiques
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// déclarer les routes
app.use(authRoutes);
app.use(passwordRoutes);
app.use(userRoutes);
app.use(photoRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
