import mongoose from 'mongoose';

const avisSchema = new mongoose.Schema({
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
  reservation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation',
    required: true
  },
  note: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  commentaire: {
    type: String,
    required: true,
    minlength: 10,
    maxlength: 1000
  },
  dateVisite: {
    type: Date,
    required: true
  },
  reponseProprietaire: {
    texte: String,
    date: Date
  }
}, {
  timestamps: true
});

// Un client ne peut laisser qu'un seul avis par réservation
avisSchema.index({ client: 1, reservation: 1 }, { unique: true });

const Avis = mongoose.model('Avis', avisSchema);

export default Avis;
