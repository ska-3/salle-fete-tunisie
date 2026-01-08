import express from 'express';
import {
  createReservation,
  getAllReservations,
  getMesReservations,
  getReservationById,
  updateStatutReservation,
  annulerReservation,
  getReservationsSalle
} from '../controllers/reservationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, authorize('admin'), getAllReservations)
  .post(protect, createReservation);

router.get('/mes-reservations', protect, getMesReservations);
router.get('/salle/:salleId', protect, authorize('proprietaire', 'admin'), getReservationsSalle);

router.route('/:id')
  .get(protect, getReservationById);

router.put('/:id/statut', protect, updateStatutReservation);
router.put('/:id/annuler', protect, annulerReservation);

export default router;
