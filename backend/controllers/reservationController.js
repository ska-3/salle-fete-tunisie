import Reservation from '../models/Reservation.js';
import Salle from '../models/Salle.js';

// @desc    Créer une réservation
// @route   POST /api/reservations
// @access  Private
export const createReservation = async (req, res) => {
  try {
    const { salle, dateDebut, dateFin, nombrePersonnes, typeFete, commentaire } = req.body;

    // Vérifier que la salle existe
    const salleExiste = await Salle.findById(salle);

    if (!salleExiste) {
      return res.status(404).json({ message: 'Salle non trouvée' });
    }

    // Vérifier la capacité
    if (nombrePersonnes > salleExiste.capacite) {
      return res.status(400).json({ 
        message: `La capacité maximale de cette salle est de ${salleExiste.capacite} personnes` 
      });
    }

    // Vérifier la disponibilité
    const reservationsExistantes = await Reservation.find({
      salle,
      statut: { $in: ['en_attente', 'confirmee'] },
      $or: [
        {
          dateDebut: { $lte: new Date(dateFin) },
          dateFin: { $gte: new Date(dateDebut) }
        }
      ]
    });

    if (reservationsExistantes.length > 0) {
      return res.status(400).json({ 
        message: 'La salle n\'est pas disponible pour ces dates' 
      });
    }

    // Calculer le prix total
    const dateDebutObj = new Date(dateDebut);
    const dateFinObj = new Date(dateFin);
    const nombreJours = Math.ceil((dateFinObj - dateDebutObj) / (1000 * 60 * 60 * 24));
    const prixTotal = nombreJours * salleExiste.prixParJour;

    // Créer la réservation
    const reservation = await Reservation.create({
      salle,
      client: req.user._id,
      dateDebut,
      dateFin,
      nombrePersonnes,
      typeFete,
      prixTotal,
      commentaire
    });

    const reservationPopulated = await Reservation.findById(reservation._id)
      .populate('salle', 'nom adresse images')
      .populate('client', 'nom prenom email telephone');

    res.status(201).json({
      success: true,
      data: reservationPopulated
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Obtenir toutes les réservations (Admin)
// @route   GET /api/reservations
// @access  Private/Admin
export const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate('salle', 'nom adresse')
      .populate('client', 'nom prenom email telephone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reservations.length,
      data: reservations
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Obtenir les réservations de l'utilisateur connecté
// @route   GET /api/reservations/mes-reservations
// @access  Private
export const getMesReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ client: req.user._id })
      .populate('salle', 'nom adresse images prixParJour')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reservations.length,
      data: reservations
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Obtenir une réservation par ID
// @route   GET /api/reservations/:id
// @access  Private
export const getReservationById = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('salle')
      .populate('client', 'nom prenom email telephone');

    if (!reservation) {
      return res.status(404).json({ message: 'Réservation non trouvée' });
    }

    // Vérifier que l'utilisateur est autorisé
    if (
      reservation.client._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' &&
      req.user.role !== 'proprietaire'
    ) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    res.json({
      success: true,
      data: reservation
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Mettre à jour le statut d'une réservation
// @route   PUT /api/reservations/:id/statut
// @access  Private
export const updateStatutReservation = async (req, res) => {
  try {
    const { statut } = req.body;

    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ message: 'Réservation non trouvée' });
    }

    // Vérifier les permissions
    const salle = await Salle.findById(reservation.salle);
    const estProprietaire = salle.proprietaire.toString() === req.user._id.toString();
    const estClient = reservation.client.toString() === req.user._id.toString();

    if (!estProprietaire && !estClient && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    reservation.statut = statut;
    await reservation.save();

    res.json({
      success: true,
      data: reservation
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Annuler une réservation
// @route   PUT /api/reservations/:id/annuler
// @access  Private
export const annulerReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ message: 'Réservation non trouvée' });
    }

    // Vérifier que l'utilisateur est le client
    if (reservation.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    // Vérifier que la réservation n'est pas déjà annulée ou terminée
    if (reservation.statut === 'annulee' || reservation.statut === 'terminee') {
      return res.status(400).json({ 
        message: 'Cette réservation ne peut pas être annulée' 
      });
    }

    reservation.statut = 'annulee';
    await reservation.save();

    res.json({
      success: true,
      message: 'Réservation annulée avec succès',
      data: reservation
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Obtenir les réservations d'une salle
// @route   GET /api/reservations/salle/:salleId
// @access  Private (Propriétaire)
export const getReservationsSalle = async (req, res) => {
  try {
    const salle = await Salle.findById(req.params.salleId);

    if (!salle) {
      return res.status(404).json({ message: 'Salle non trouvée' });
    }

    // Vérifier que l'utilisateur est le propriétaire
    if (salle.proprietaire.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    const reservations = await Reservation.find({ salle: req.params.salleId })
      .populate('client', 'nom prenom email telephone')
      .sort({ dateDebut: 1 });

    res.json({
      success: true,
      count: reservations.length,
      data: reservations
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};
