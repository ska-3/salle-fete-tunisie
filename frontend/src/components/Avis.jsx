import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from 'react-toastify';
import { FiStar, FiSend } from 'react-icons/fi';

const Avis = ({ salleId }) => {
  const { user, isAuthenticated } = useAuth();
  const [avis, setAvis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [canReview, setCanReview] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    note: 5,
    commentaire: '',
    reservationId: ''
  });

  useEffect(() => {
    fetchAvis();
    if (isAuthenticated && user?.role === 'client') {
      checkCanReview();
    }
  }, [salleId, isAuthenticated]);

  const fetchAvis = async () => {
    try {
      const { data } = await api.get(`/avis/salle/${salleId}`);
      setAvis(data.data);
    } catch (error) {
      console.error('Erreur chargement avis:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkCanReview = async () => {
    try {
      // Vérifier si l'utilisateur a des réservations terminées sans avis
      const { data } = await api.get('/reservations/mes-reservations');
      const reservationsTerminees = data.data.filter(
        res => res.salle._id === salleId && 
               res.statut === 'terminee' &&
               !res.hasReview
      );
      
      if (reservationsTerminees.length > 0) {
        setCanReview(true);
        setFormData(prev => ({ ...prev, reservationId: reservationsTerminees[0]._id }));
      }
    } catch (error) {
      console.error('Erreur vérification:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.reservationId) {
      toast.error('Aucune réservation éligible trouvée');
      return;
    }

    try {
      await api.post('/avis', {
        salle: salleId,
        reservation: formData.reservationId,
        note: formData.note,
        commentaire: formData.commentaire,
        dateVisite: new Date()
      });

      toast.success('Avis publié avec succès !');
      setShowForm(false);
      setFormData({ note: 5, commentaire: '', reservationId: '' });
      setCanReview(false);
      fetchAvis();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la publication');
    }
  };

  const renderStars = (note, interactive = false, onSelect = null) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map(star => (
          <FiStar
            key={star}
            className={`text-2xl ${
              star <= note 
                ? 'text-yellow-500 fill-yellow-500' 
                : 'text-gray-300'
            } ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''}`}
            onClick={() => interactive && onSelect && onSelect(star)}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return <div className="text-center py-8">Chargement des avis...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Bouton pour laisser un avis */}
      {canReview && !showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary"
        >
          Laisser un avis
        </button>
      )}

      {/* Formulaire d'avis */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4">Laisser votre avis</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Note *
              </label>
              {renderStars(formData.note, true, (note) => setFormData({...formData, note}))}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Commentaire * (10-1000 caractères)
              </label>
              <textarea
                required
                minLength={10}
                maxLength={1000}
                rows="4"
                value={formData.commentaire}
                onChange={(e) => setFormData({...formData, commentaire: e.target.value})}
                className="input-field"
                placeholder="Partagez votre expérience..."
              />
              <p className="text-sm text-gray-500 mt-1">
                {formData.commentaire.length} / 1000 caractères
              </p>
            </div>

            <div className="flex space-x-3">
              <button type="submit" className="btn-primary flex items-center space-x-2">
                <FiSend />
                <span>Publier</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setFormData({ note: 5, commentaire: '', reservationId: formData.reservationId });
                }}
                className="btn-secondary"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Liste des avis */}
      <div className="space-y-4">
        <h3 className="text-2xl font-semibold">
          Avis ({avis.length})
        </h3>

        {avis.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Aucun avis pour le moment. Soyez le premier à laisser un avis !
          </div>
        ) : (
          avis.map(review => (
            <div key={review._id} className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold text-lg">
                    {review.client?.prenom} {review.client?.nom}
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString('fr-FR')}
                  </div>
                </div>
                {renderStars(review.note)}
              </div>

              <p className="text-gray-700 mb-4">{review.commentaire}</p>

              {/* Réponse du propriétaire */}
              {review.reponseProprietaire && (
                <div className="bg-gray-50 rounded-lg p-4 ml-8">
                  <div className="font-semibold text-sm text-primary-600 mb-1">
                    Réponse du propriétaire
                  </div>
                  <p className="text-gray-700 text-sm">
                    {review.reponseProprietaire.texte}
                  </p>
                  <div className="text-xs text-gray-500 mt-2">
                    {new Date(review.reponseProprietaire.date).toLocaleDateString('fr-FR')}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Avis;
