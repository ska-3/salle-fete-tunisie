import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import { errorHandler, notFound } from './middleware/error.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import salleRoutes from './routes/salleRoutes.js';
import reservationRoutes from './routes/reservationRoutes.js';
import avisRoutes from './routes/avisRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

// Charger les variables d'environnement
dotenv.config();

// Connexion à la base de données
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes de base
app.get('/', (req, res) => {
  res.json({
    message: '🎉 API Réservation de Salles de Fête - Tunisie',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      salles: '/api/salles',
      reservations: '/api/reservations',
      avis: '/api/avis',
      upload: '/api/upload'
    }
  });
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/salles', salleRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/avis', avisRoutes);
app.use('/api/upload', uploadRoutes);

// Middleware de gestion d'erreurs
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Serveur lancé en mode ${process.env.NODE_ENV} sur le port ${PORT}`);
});
