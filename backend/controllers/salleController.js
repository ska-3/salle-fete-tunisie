import Salle from '../models/Salle.js';
import Reservation from '../models/Reservation.js';

// @desc    Obtenir toutes les salles avec filtres
// @route   GET /api/salles
// @access  Public
export const getSalles = async (req, res) => {
  try {
    const { 
      ville, 
      capaciteMin, 
      capaciteMax, 
      prixMin, 
      prixMax, 
      equipements,
      typesSalle,
      page = 1,
      limit = 10 
    } = req.query;

    // Construire le filtre
    let query = { disponible: true };

    if (ville) query['adresse.ville'] = ville;
    if (capaciteMin) query.capacite = { ...query.capacite, $gte: parseInt(capaciteMin) };
    if (capaciteMax) query.capacite = { ...query.capacite, $lte: parseInt(capaciteMax) };
    if (prixMin) query.prixParJour = { ...query.prixParJour, $gte: parseFloat(prixMin) };
    if (prixMax) query.prixParJour = { ...query.prixParJour, $lte: parseFloat(prixMax) };
    if (equipements) query.equipements = { $all: equipements.split(',') };
    if (typesSalle) query.typesSalle = { $in: typesSalle.split(',') };

    // Pagination
    const skip = (page - 1) * limit;

    const salles = await Salle.find(query)
      .populate('proprietaire', 'nom prenom email telephone')
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Salle.countDocuments(query);

    res.json({
      success: true,
      count: salles.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: salles
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Obtenir une salle par ID
// @route   GET /api/salles/:id
// @access  Public
export const getSalleById = async (req, res) => {
  try {
    const salle = await Salle.findById(req.params.id)
      .populate('proprietaire', 'nom prenom email telephone');

    if (!salle) {
      return res.status(404).json({ message: 'Salle non trouvée' });
    }

    res.json({
      success: true,
      data: salle
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Créer une nouvelle salle
// @route   POST /api/salles
// @access  Private (Propriétaire/Admin)
export const createSalle = async (req, res) => {
  try {
    const salle = await Salle.create({
      ...req.body,
      proprietaire: req.user._id
    });

    res.status(201).json({
      success: true,
      data: salle
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Mettre à jour une salle
// @route   PUT /api/salles/:id
// @access  Private (Propriétaire/Admin)
export const updateSalle = async (req, res) => {
  try {
    let salle = await Salle.findById(req.params.id);

    if (!salle) {
      return res.status(404).json({ message: 'Salle non trouvée' });
    }

    // Vérifier que l'utilisateur est le propriétaire ou admin
    if (salle.proprietaire.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Non autorisé à modifier cette salle' });
    }

    salle = await Salle.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      data: salle
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Supprimer une salle
// @route   DELETE /api/salles/:id
// @access  Private (Propriétaire/Admin)
export const deleteSalle = async (req, res) => {
  try {
    const salle = await Salle.findById(req.params.id);

    if (!salle) {
      return res.status(404).json({ message: 'Salle non trouvée' });
    }

    // Vérifier que l'utilisateur est le propriétaire ou admin
    if (salle.proprietaire.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Non autorisé à supprimer cette salle' });
    }

    await salle.deleteOne();

    res.json({
      success: true,
      message: 'Salle supprimée avec succès'
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Vérifier la disponibilité d'une salle
// @route   GET /api/salles/:id/disponibilite
// @access  Public
export const checkDisponibilite = async (req, res) => {
  try {
    const { dateDebut, dateFin } = req.query;

    if (!dateDebut || !dateFin) {
      return res.status(400).json({ message: 'Les dates de début et fin sont requises' });
    }

    const salle = await Salle.findById(req.params.id);

    if (!salle) {
      return res.status(404).json({ message: 'Salle non trouvée' });
    }

    // Vérifier les réservations existantes
    const reservationsExistantes = await Reservation.find({
      salle: req.params.id,
      statut: { $in: ['en_attente', 'confirmee'] },
      $or: [
        {
          dateDebut: { $lte: new Date(dateFin) },
          dateFin: { $gte: new Date(dateDebut) }
        }
      ]
    });

    const disponible = reservationsExistantes.length === 0;

    res.json({
      success: true,
      disponible,
      reservations: reservationsExistantes.length
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    Obtenir les salles d'un propriétaire
// @route   GET /api/salles/proprietaire/:proprietaireId
// @access  Private
export const getSallesProprietaire = async (req, res) => {
  try {
    const salles = await Salle.find({ proprietaire: req.params.proprietaireId });

    res.json({
      success: true,
      count: salles.length,
      data: salles
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};
