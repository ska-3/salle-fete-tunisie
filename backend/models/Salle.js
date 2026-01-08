import mongoose from 'mongoose';

const salleSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: [true, 'Le nom de la salle est requis'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'La description est requise'],
    minlength: 50
  },
  adresse: {
    rue: { type: String, required: true },
    ville: { 
      type: String, 
      required: true,
      enum: ['Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Sfax', 'Sousse', 'Nabeul', 
             'Bizerte', 'Monastir', 'Mahdia', 'Gabès', 'Médenine', 'Gafsa', 'Kairouan',
             'Kasserine', 'Jendouba', 'Béja', 'Siliana', 'Kef', 'Zaghouan', 'Tozeur',
             'Tataouine', 'Kébili', 'Sidi Bouzid']
    },
    codePostal: { type: String, required: true },
    coordonnees: {
      latitude: Number,
      longitude: Number
    }
  },
  capacite: {
    type: Number,
    required: [true, 'La capacité est requise'],
    min: 10
  },
  prixParJour: {
    type: Number,
    required: [true, 'Le prix par jour est requis'],
    min: 0
  },
  images: [{
    url: String,
    alt: String
  }],
  equipements: [{
    type: String,
    enum: ['Climatisation', 'Chauffage', 'Sono', 'Éclairage', 'Scène', 'Cuisine',
           'Parking', 'Jardin', 'Piscine', 'Wifi', 'Projecteur', 'Tables', 'Chaises',
           'Décoration', 'Toilettes', 'Accès handicapés']
  }],
  typesSalle: [{
    type: String,
    enum: ['Mariage', 'Anniversaire', 'Conférence', 'Séminaire', 'Concert',
           'Exposition', 'Fiançailles', 'Baptême', 'Événement corporatif']
  }],
  disponible: {
    type: Boolean,
    default: true
  },
  proprietaire: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  notation: {
    moyenne: { type: Number, default: 0, min: 0, max: 5 },
    nombreAvis: { type: Number, default: 0 }
  },
  politiqueAnnulation: {
    type: String,
    default: 'Annulation gratuite jusqu\'à 7 jours avant l\'événement'
  }
}, {
  timestamps: true
});

// Index pour la recherche géographique
salleSchema.index({ 'adresse.coordonnees': '2dsphere' });
salleSchema.index({ 'adresse.ville': 1, prixParJour: 1 });

const Salle = mongoose.model('Salle', salleSchema);

export default Salle;
