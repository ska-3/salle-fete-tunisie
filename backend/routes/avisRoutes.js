import express from 'express';
import {
  createAvis,
  getAvisSalle,
  repondreAvis,
  deleteAvis
} from '../controllers/avisController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, createAvis);
router.get('/salle/:salleId', getAvisSalle);
router.put('/:id/reponse', protect, authorize('proprietaire', 'admin'), repondreAvis);
router.delete('/:id', protect, deleteAvis);

export default router;
