import express from 'express';
import { uploadSalleImages, deleteSalleImage } from '../controllers/uploadController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// Routes pour l'upload d'images
router.post('/salle/:id', protect, upload.array('images', 5), uploadSalleImages);
router.delete('/salle/:id/image/:imageId', protect, deleteSalleImage);

export default router;
