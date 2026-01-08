import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema({
  salle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Salle',
    required: true
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dateDebut: {
    type: Date,
    required: [true, 'La date de début est requise']
  },
  dateFin: {
    type: Date,
    required: [true, 'La date de fin est requise']
  },
  nombrePersonnes: {
    type: Number,
    required: true,
    min: 1
  },
  typeFete: {
    type: String,
    required: true,
    enum: ['Mariage', 'Anniversaire', 'Conférence', 'Séminaire', 'Concert',
           'Exposition', 'Fiançailles', 'Baptême', 'Événement corporatif', 'Autre']
  },
  prixTotal: {
    type: Number,
    required: true,
    min: 0
  },
  statut: {
    type: String,
    enum: ['en_attente', 'confirmee', 'annulee', 'terminee'],
    default: 'en_attente'
  },
  commentaire: {
    type: String,
    maxlength: 500
  },
  servicesSupplementaires: [{
    nom: String,
    prix: Number
  }],
  paiement: {
    statut: {
      type: String,
      enum: ['non_paye', 'acompte', 'paye'],
      default: 'non_paye'
    },
    montantPaye: {
      type: Number,
      default: 0
    },
    methodePaiement: {
      type: String,
      enum: ['carte', 'especes', 'virement', 'cheque']
    }
  }
}, {
  timestamps: true
});

// Validation: date de fin après date de début
reservationSchema.pre('save', function(next) {
  if (this.dateFin <= this.dateDebut) {
    next(new Error('La date de fin doit être après la date de début'));
  }
  next();
});

// Index pour optimiser les recherches
reservationSchema.index({ salle: 1, dateDebut: 1, dateFin: 1 });
reservationSchema.index({ client: 1, statut: 1 });

const Reservation = mongoose.model('Reservation', reservationSchema);

export default Reservation;
