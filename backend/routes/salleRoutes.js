import express from 'express';
import {
  getSalles,
  getSalleById,
  createSalle,
  updateSalle,
  deleteSalle,
  checkDisponibilite,
  getSallesProprietaire
} from '../controllers/salleController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(getSalles)
  .post(protect, authorize('proprietaire', 'admin'), createSalle);

router.route('/:id')
  .get(getSalleById)
  .put(protect, authorize('proprietaire', 'admin'), updateSalle)
  .delete(protect, authorize('proprietaire', 'admin'), deleteSalle);

router.get('/:id/disponibilite', checkDisponibilite);
router.get('/proprietaire/:proprietaireId', protect, getSallesProprietaire);

export default router;
