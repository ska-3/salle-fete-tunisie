import { cloudinary } from '../config/cloudinary.js';
import Salle from '../models/Salle.js';

// @desc    Upload images pour une salle
// @route   POST /api/upload/salle/:id
// @access  Private (Propriétaire)
export const uploadSalleImages = async (req, res) => {
  try {
    const salle = await Salle.findById(req.params.id);

    if (!salle) {
      return res.status(404).json({ message: 'Salle non trouvée' });
    }

    // Vérifier que l'utilisateur est le propriétaire
    if (salle.proprietaire.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    // Récupérer les URLs des images uploadées
    const imageUrls = req.files.map(file => ({
      url: file.path,
      public_id: file.filename
    }));

    // Ajouter les nouvelles images
    salle.images.push(...imageUrls);
    await salle.save();

    res.status(200).json({
      success: true,
      data: salle
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Supprimer une image d'une salle
// @route   DELETE /api/upload/salle/:id/image/:imageId
// @access  Private (Propriétaire)
export const deleteSalleImage = async (req, res) => {
  try {
    const salle = await Salle.findById(req.params.id);

    if (!salle) {
      return res.status(404).json({ message: 'Salle non trouvée' });
    }

    // Vérifier que l'utilisateur est le propriétaire
    if (salle.proprietaire.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    // Trouver l'image à supprimer
    const imageIndex = salle.images.findIndex(
      img => img._id.toString() === req.params.imageId
    );

    if (imageIndex === -1) {
      return res.status(404).json({ message: 'Image non trouvée' });
    }

    const image = salle.images[imageIndex];

    // Supprimer de Cloudinary
    if (image.public_id) {
      await cloudinary.uploader.destroy(image.public_id);
    }

    // Supprimer du tableau
    salle.images.splice(imageIndex, 1);
    await salle.save();

    res.status(200).json({
      success: true,
      data: salle
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
