import Avis from '../models/Avis.js';
import Reservation from '../models/Reservation.js';
import Salle from '../models/Salle.js';

// @desc    Créer un avis
// @route   POST /api/avis
// @access  Private
export const createAvis = async (req, res) => {
  try {
    const { salle, reservation, note, commentaire, dateVisite } = req.body;

    // Vérifier que la réservation existe et appartient à l'utilisateur
    const reservationExiste = await Reservation.findById(reservation);

    if (!reservationExiste) {
      return res.status(404).json({ message: 'Réservation non trouvée' });
    }

    if (reservationExiste.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    // Vérifier que la réservation est terminée
    if (reservationExiste.statut !== 'terminee') {
      return res.status(400).json({ 
        message: 'Vous ne pouvez laisser un avis que pour une réservation terminée' 
      });
    }

    // Créer l'avis
    const avis = await Avis.create({
      salle,
      client: req.user._id,
      reservation,
      note,
      commentaire,
      dateVisite
    });

    // Mettre à jour la notation moyenne de la salle
    const tousLesAvis = await Avis.find({ salle });
    const moyenneNote = tousLesAvis.reduce((acc, curr) => acc + curr.note, 0) / tousLesAvis.length;

    await Salle.findByIdAndUpdate(salle, {
      'notation.moyenne': moyenneNote,
      'notation.nombreAvis': tousLesAvis.length
    });

    const avisPopulated = await Avis.findById(avis._id)
      .populate('client', 'nom prenom')
      .populate('salle', 'nom');

    res.status(201).json({
      success: true,
      data: avisPopulated
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Obtenir tous les avis d'une salle
// @route   GET /api/avis/salle/:salleId
// @access  Public
export const getAvisSalle = async (req, res) => {
  try {
    const avis = await Avis.find({ salle: req.params.salleId })
      .populate('client', 'nom prenom')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: avis.length,
      data: avis
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Répondre à un avis (Propriétaire)
// @route   PUT /api/avis/:id/reponse
// @access  Private (Propriétaire)
export const repondreAvis = async (req, res) => {
  try {
    const { texte } = req.body;

    const avis = await Avis.findById(req.params.id);

    if (!avis) {
      return res.status(404).json({ message: 'Avis non trouvé' });
    }

    // Vérifier que l'utilisateur est le propriétaire de la salle
    const salle = await Salle.findById(avis.salle);

    if (salle.proprietaire.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    avis.reponseProprietaire = {
      texte,
      date: new Date()
    };

    await avis.save();

    res.json({
      success: true,
      data: avis
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Supprimer un avis
// @route   DELETE /api/avis/:id
// @access  Private (Client/Admin)
export const deleteAvis = async (req, res) => {
  try {
    const avis = await Avis.findById(req.params.id);

    if (!avis) {
      return res.status(404).json({ message: 'Avis non trouvé' });
    }

    // Vérifier que l'utilisateur est l'auteur ou admin
    if (avis.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    await avis.deleteOne();

    // Mettre à jour la notation moyenne de la salle
    const tousLesAvis = await Avis.find({ salle: avis.salle });
    const moyenneNote = tousLesAvis.length > 0 
      ? tousLesAvis.reduce((acc, curr) => acc + curr.note, 0) / tousLesAvis.length 
      : 0;

    await Salle.findByIdAndUpdate(avis.salle, {
      'notation.moyenne': moyenneNote,
      'notation.nombreAvis': tousLesAvis.length
    });

    res.json({
      success: true,
      message: 'Avis supprimé avec succès'
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};
