import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from 'react-toastify';
import { FiCalendar, FiMapPin, FiUsers, FiDollarSign, FiX, FiEye } from 'react-icons/fi';

const MesReservations = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      const { data } = await api.get('/reservations/mes-reservations');
      setReservations(data.data);
    } catch (error) {
      toast.error('Erreur lors du chargement de vos réservations');
    } finally {
      setLoading(false);
    }
  };

  const handleAnnuler = async (id, nomSalle) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir annuler votre réservation pour "${nomSalle}" ?`)) {
      return;
    }

    try {
      await api.put(`/reservations/${id}/annuler`);
      toast.success('Réservation annulée avec succès');
      
      // Mettre à jour l'état local
      setReservations(reservations.map(res => 
        res._id === id ? { ...res, statut: 'annulee' } : res
      ));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'annulation');
    }
  };

  const getStatutBadge = (statut) => {
    const badges = {
      'en_attente': 'bg-yellow-100 text-yellow-800',
      'confirmee': 'bg-green-100 text-green-800',
      'annulee': 'bg-red-100 text-red-800',
      'terminee': 'bg-gray-100 text-gray-800'
    };

    const labels = {
      'en_attente': 'En attente',
      'confirmee': 'Confirmée',
      'annulee': 'Annulée',
      'terminee': 'Terminée'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${badges[statut]}`}>
        {labels[statut]}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-primary-600">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold text-gray-900">Mes Réservations</h1>
          <p className="text-gray-600 mt-2">Gérez vos réservations de salles</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">Total</div>
            <div className="text-3xl font-bold text-primary-600">{reservations.length}</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">En attente</div>
            <div className="text-3xl font-bold text-yellow-600">
              {reservations.filter(r => r.statut === 'en_attente').length}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">Confirmées</div>
            <div className="text-3xl font-bold text-green-600">
              {reservations.filter(r => r.statut === 'confirmee').length}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">Annulées</div>
            <div className="text-3xl font-bold text-red-600">
              {reservations.filter(r => r.statut === 'annulee').length}
            </div>
          </div>
        </div>

        {/* Liste des réservations */}
        {reservations.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <div className="text-6xl mb-4">📅</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Aucune réservation
            </h2>
            <p className="text-gray-600 mb-6">
              Vous n'avez pas encore réservé de salle
            </p>
            <button
              onClick={() => navigate('/salles')}
              className="btn-primary"
            >
              Découvrir nos salles
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {reservations.map(reservation => (
              <div
                key={reservation._id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-4">
                      {/* Image salle */}
                      <div className="w-24 h-24 bg-gradient-to-r from-primary-400 to-primary-600 rounded-lg overflow-hidden flex-shrink-0">
                        {reservation.salle?.images && reservation.salle.images[0] ? (
                          <img
                            src={reservation.salle.images[0].url}
                            alt={reservation.salle.nom}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white text-3xl">
                            🎉
                          </div>
                        )}
                      </div>

                      {/* Info réservation */}
                      <div>
                        <h3 className="text-xl font-semibold mb-2">
                          {reservation.salle?.nom || 'Salle supprimée'}
                        </h3>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center space-x-2">
                            <FiMapPin className="text-primary-600" />
                            <span>{reservation.salle?.adresse?.ville}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <FiCalendar className="text-primary-600" />
                            <span>
                              Du {new Date(reservation.dateDebut).toLocaleDateString('fr-FR')} au {new Date(reservation.dateFin).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <FiUsers className="text-primary-600" />
                            <span>{reservation.nombrePersonnes} personnes</span>
                          </div>
                        </div>
                        <div className="mt-2">
                          <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded">
                            {reservation.typeFete}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Statut et actions */}
                    <div className="text-right">
                      <div className="mb-3">
                        {getStatutBadge(reservation.statut)}
                      </div>
                      <div className="text-2xl font-bold text-primary-600 mb-3">
                        {reservation.prixTotal} DT
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => navigate(`/salles/${reservation.salle?._id}`)}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-lg transition-colors"
                          title="Voir la salle"
                        >
                          <FiEye />
                        </button>
                        {(reservation.statut === 'en_attente' || reservation.statut === 'confirmee') && (
                          <button
                            onClick={() => handleAnnuler(reservation._id, reservation.salle?.nom)}
                            className="bg-red-100 hover:bg-red-200 text-red-700 p-2 rounded-lg transition-colors"
                            title="Annuler"
                          >
                            <FiX />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Commentaire */}
                  {reservation.commentaire && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <strong>Commentaire :</strong> {reservation.commentaire}
                      </p>
                    </div>
                  )}

                  {/* Paiement */}
                  <div className="mt-4 pt-4 border-t flex items-center justify-between">
                    <div className="text-sm">
                      <span className="text-gray-600">Paiement : </span>
                      <span className={`font-semibold ${
                        reservation.paiement?.statut === 'paye' ? 'text-green-600' :
                        reservation.paiement?.statut === 'acompte' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {reservation.paiement?.statut === 'paye' ? 'Payé' :
                         reservation.paiement?.statut === 'acompte' ? 'Acompte versé' :
                         'Non payé'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      Réservé le {new Date(reservation.createdAt).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MesReservations;
