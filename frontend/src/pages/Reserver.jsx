import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from 'react-toastify';
import { FiCalendar, FiUsers, FiDollarSign, FiMessageSquare, FiCheck } from 'react-icons/fi';

const Reserver = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const { salle, dateDebut: initialDateDebut, dateFin: initialDateFin } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    dateDebut: initialDateDebut || '',
    dateFin: initialDateFin || '',
    nombrePersonnes: '',
    typeFete: '',
    commentaire: ''
  });

  const typesFete = [
    'Mariage', 'Anniversaire', 'Conférence', 'Séminaire', 'Concert',
    'Exposition', 'Fiançailles', 'Baptême', 'Événement corporatif', 'Autre'
  ];

  // Rediriger si pas de salle
  if (!salle) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Erreur</h2>
          <p className="text-gray-600 mb-6">Aucune salle sélectionnée</p>
          <button onClick={() => navigate('/salles')} className="btn-primary">
            Voir les salles
          </button>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateTotal = () => {
    if (!formData.dateDebut || !formData.dateFin) return 0;
    
    const debut = new Date(formData.dateDebut);
    const fin = new Date(formData.dateFin);
    const nombreJours = Math.ceil((fin - debut) / (1000 * 60 * 60 * 24));
    
    return nombreJours * salle.prixParJour;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (parseInt(formData.nombrePersonnes) > salle.capacite) {
      toast.error(`La capacité maximale est de ${salle.capacite} personnes`);
      return;
    }

    if (new Date(formData.dateFin) <= new Date(formData.dateDebut)) {
      toast.error('La date de fin doit être après la date de début');
      return;
    }

    setLoading(true);

    try {
      const reservationData = {
        salle: salle._id,
        dateDebut: formData.dateDebut,
        dateFin: formData.dateFin,
        nombrePersonnes: parseInt(formData.nombrePersonnes),
        typeFete: formData.typeFete,
        commentaire: formData.commentaire
      };

      const { data } = await api.post('/reservations', reservationData);
      
      toast.success('Réservation créée avec succès !');
      navigate('/mes-reservations');
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error(error.response.data.message || 'La salle n\'est pas disponible pour ces dates');
      } else {
        toast.error('Erreur lors de la création de la réservation');
      }
    } finally {
      setLoading(false);
    }
  };

  const prixTotal = calculateTotal();
  const nombreJours = formData.dateDebut && formData.dateFin 
    ? Math.ceil((new Date(formData.dateFin) - new Date(formData.dateDebut)) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-display font-bold mb-8">Réserver une salle</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulaire */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md p-8">
              <h2 className="text-2xl font-semibold mb-6">Détails de la réservation</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <FiCalendar className="inline mr-2" />
                      Date de début *
                    </label>
                    <input
                      type="date"
                      name="dateDebut"
                      required
                      value={formData.dateDebut}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <FiCalendar className="inline mr-2" />
                      Date de fin *
                    </label>
                    <input
                      type="date"
                      name="dateFin"
                      required
                      value={formData.dateFin}
                      onChange={handleChange}
                      min={formData.dateDebut || new Date().toISOString().split('T')[0]}
                      className="input-field"
                    />
                  </div>
                </div>

                {/* Nombre de personnes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FiUsers className="inline mr-2" />
                    Nombre de personnes *
                  </label>
                  <input
                    type="number"
                    name="nombrePersonnes"
                    required
                    min="1"
                    max={salle.capacite}
                    value={formData.nombrePersonnes}
                    onChange={handleChange}
                    className="input-field"
                    placeholder={`Maximum ${salle.capacite} personnes`}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Capacité maximale : {salle.capacite} personnes
                  </p>
                </div>

                {/* Type de fête */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type d'événement *
                  </label>
                  <select
                    name="typeFete"
                    required
                    value={formData.typeFete}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="">Sélectionnez le type d'événement</option>
                    {typesFete.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {/* Commentaire */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FiMessageSquare className="inline mr-2" />
                    Commentaire (optionnel)
                  </label>
                  <textarea
                    name="commentaire"
                    rows="4"
                    value={formData.commentaire}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Ajoutez des détails ou des demandes spéciales..."
                    maxLength="500"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {formData.commentaire.length} / 500 caractères
                  </p>
                </div>

                {/* Boutons */}
                <div className="flex items-center justify-end space-x-4 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="btn-secondary"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary flex items-center space-x-2 disabled:opacity-50"
                  >
                    <FiCheck />
                    <span>{loading ? 'Réservation...' : 'Confirmer la réservation'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Résumé */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-4">
              <h3 className="text-xl font-semibold mb-4">Résumé</h3>

              {/* Info salle */}
              <div className="mb-6">
                <div className="h-32 bg-gradient-to-r from-primary-400 to-primary-600 rounded-lg mb-3">
                  {salle.images && salle.images[0] ? (
                    <img
                      src={salle.images[0].url}
                      alt={salle.nom}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-4xl">
                      🎉
                    </div>
                  )}
                </div>
                <h4 className="font-semibold text-lg">{salle.nom}</h4>
                <p className="text-gray-600 text-sm">{salle.adresse.ville}</p>
              </div>

              {/* Détails réservation */}
              {formData.dateDebut && formData.dateFin && (
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Dates</span>
                    <span className="font-medium">
                      {new Date(formData.dateDebut).toLocaleDateString('fr-FR')} - {new Date(formData.dateFin).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Durée</span>
                    <span className="font-medium">{nombreJours} jour{nombreJours > 1 ? 's' : ''}</span>
                  </div>

                  {formData.nombrePersonnes && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Invités</span>
                      <span className="font-medium">{formData.nombrePersonnes} personnes</span>
                    </div>
                  )}

                  {formData.typeFete && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Type</span>
                      <span className="font-medium">{formData.typeFete}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Calcul prix */}
              {prixTotal > 0 && (
                <div className="border-t pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">
                      {salle.prixParJour} DT × {nombreJours} jour{nombreJours > 1 ? 's' : ''}
                    </span>
                    <span className="font-semibold">{prixTotal} DT</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-lg font-bold border-t pt-3">
                    <span>Total</span>
                    <span className="text-primary-600 flex items-center">
                      <FiDollarSign />
                      {prixTotal} DT
                    </span>
                  </div>
                </div>
              )}

              {/* Info paiement */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <FiCheck className="inline mr-2" />
                  Aucun paiement requis maintenant
                </p>
              </div>

              {/* Politique d'annulation */}
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600">
                  <strong>Annulation :</strong> {salle.politiqueAnnulation}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reserver;
