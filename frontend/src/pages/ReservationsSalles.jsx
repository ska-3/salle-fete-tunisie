import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from 'react-toastify';
import { FiCalendar, FiMapPin, FiUsers, FiDollarSign, FiCheck, FiX, FiEye, FiFilter } from 'react-icons/fi';

const ReservationsSalles = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [salles, setSalles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSalle, setSelectedSalle] = useState('all');
  const [selectedStatut, setSelectedStatut] = useState('all');

  useEffect(() => {
    if (user?.role !== 'proprietaire' && user?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      // Récupérer les salles du propriétaire
      const { data: sallesData } = await api.get(`/salles/proprietaire/${user._id}`);
      setSalles(sallesData.data);

      // Récupérer toutes les réservations pour chaque salle
      const allReservations = [];
      for (const salle of sallesData.data) {
        try {
          const { data: resData } = await api.get(`/reservations/salle/${salle._id}`);
          allReservations.push(...resData.data);
        } catch (error) {
          console.error(`Erreur pour la salle ${salle._id}:`, error);
        }
      }

      setReservations(allReservations);
    } catch (error) {
      toast.error('Erreur lors du chargement des réservations');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatut = async (reservationId, nouveauStatut, nomClient) => {
    const confirmMessages = {
      'confirmee': `Confirmer la réservation de ${nomClient} ?`,
      'annulee': `Refuser la réservation de ${nomClient} ?`,
      'terminee': `Marquer la réservation de ${nomClient} comme terminée ?`
    };

    if (!window.confirm(confirmMessages[nouveauStatut])) {
      return;
    }

    try {
      await api.put(`/reservations/${reservationId}/statut`, { statut: nouveauStatut });
      
      const successMessages = {
        'confirmee': 'Réservation confirmée avec succès',
        'annulee': 'Réservation refusée',
        'terminee': 'Réservation marquée comme terminée'
      };
      
      toast.success(successMessages[nouveauStatut]);
      
      // Mettre à jour l'état local
      setReservations(reservations.map(res => 
        res._id === reservationId ? { ...res, statut: nouveauStatut } : res
      ));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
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

  // Filtrer les réservations
  const filteredReservations = reservations.filter(res => {
    const salleMatch = selectedSalle === 'all' || res.salle._id === selectedSalle;
    const statutMatch = selectedStatut === 'all' || res.statut === selectedStatut;
    return salleMatch && statutMatch;
  });

  // Calculer les statistiques
  const stats = {
    total: reservations.length,
    enAttente: reservations.filter(r => r.statut === 'en_attente').length,
    confirmees: reservations.filter(r => r.statut === 'confirmee').length,
    terminees: reservations.filter(r => r.statut === 'terminee').length,
    revenus: reservations
      .filter(r => r.statut === 'confirmee' || r.statut === 'terminee')
      .reduce((acc, r) => acc + r.prixTotal, 0)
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
          <h1 className="text-4xl font-display font-bold text-gray-900">
            Réservations de mes salles
          </h1>
          <p className="text-gray-600 mt-2">
            Gérez les réservations de vos {salles.length} salle{salles.length > 1 ? 's' : ''}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">Total</div>
            <div className="text-3xl font-bold text-primary-600">{stats.total}</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">En attente</div>
            <div className="text-3xl font-bold text-yellow-600">{stats.enAttente}</div>
            {stats.enAttente > 0 && (
              <div className="mt-2 text-xs text-yellow-600 font-semibold">
                ⚠️ Action requise
              </div>
            )}
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">Confirmées</div>
            <div className="text-3xl font-bold text-green-600">{stats.confirmees}</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">Terminées</div>
            <div className="text-3xl font-bold text-gray-600">{stats.terminees}</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">Revenus</div>
            <div className="text-2xl font-bold text-primary-600">{stats.revenus} DT</div>
          </div>
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <FiFilter className="text-gray-600" />
            <h3 className="text-lg font-semibold">Filtres</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Salle
              </label>
              <select
                value={selectedSalle}
                onChange={(e) => setSelectedSalle(e.target.value)}
                className="input-field"
              >
                <option value="all">Toutes les salles</option>
                {salles.map(salle => (
                  <option key={salle._id} value={salle._id}>
                    {salle.nom}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Statut
              </label>
              <select
                value={selectedStatut}
                onChange={(e) => setSelectedStatut(e.target.value)}
                className="input-field"
              >
                <option value="all">Tous les statuts</option>
                <option value="en_attente">En attente</option>
                <option value="confirmee">Confirmées</option>
                <option value="terminee">Terminées</option>
                <option value="annulee">Annulées</option>
              </select>
            </div>
          </div>
        </div>

        {/* Liste des réservations */}
        {filteredReservations.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <div className="text-6xl mb-4">📅</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Aucune réservation
            </h2>
            <p className="text-gray-600">
              {selectedSalle !== 'all' || selectedStatut !== 'all' 
                ? 'Aucune réservation ne correspond aux filtres sélectionnés'
                : 'Vous n\'avez pas encore reçu de réservations'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReservations.map(reservation => (
              <div
                key={reservation._id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-4 flex-1">
                      {/* Info réservation */}
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <h3 className="text-xl font-semibold">
                            {reservation.salle?.nom || 'Salle supprimée'}
                          </h3>
                          {getStatutBadge(reservation.statut)}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          {/* Info client */}
                          <div className="space-y-2">
                            <div className="text-sm">
                              <span className="text-gray-600">Client : </span>
                              <span className="font-semibold">
                                {reservation.client?.prenom} {reservation.client?.nom}
                              </span>
                            </div>
                            <div className="text-sm">
                              <span className="text-gray-600">Téléphone : </span>
                              <span className="font-semibold">
                                {reservation.client?.telephone}
                              </span>
                            </div>
                            <div className="text-sm">
                              <span className="text-gray-600">Email : </span>
                              <span className="font-semibold">
                                {reservation.client?.email}
                              </span>
                            </div>
                          </div>

                          {/* Détails réservation */}
                          <div className="space-y-2 text-sm text-gray-600">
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
                            <div className="flex items-center space-x-2">
                              <FiMapPin className="text-primary-600" />
                              <span>{reservation.salle?.adresse?.ville}</span>
                            </div>
                          </div>
                        </div>

                        <div className="inline-block">
                          <span className="text-xs bg-primary-100 text-primary-700 px-3 py-1 rounded-full">
                            {reservation.typeFete}
                          </span>
                        </div>
                      </div>

                      {/* Prix */}
                      <div className="text-right">
                        <div className="text-3xl font-bold text-primary-600 mb-2">
                          {reservation.prixTotal} DT
                        </div>
                        <div className="text-xs text-gray-500">
                          Réservé le {new Date(reservation.createdAt).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Commentaire */}
                  {reservation.commentaire && (
                    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <strong>Commentaire du client :</strong> {reservation.commentaire}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-gray-600">
                      <span className="font-semibold">Paiement : </span>
                      <span className={
                        reservation.paiement?.statut === 'paye' ? 'text-green-600' :
                        reservation.paiement?.statut === 'acompte' ? 'text-yellow-600' :
                        'text-red-600'
                      }>
                        {reservation.paiement?.statut === 'paye' ? 'Payé' :
                         reservation.paiement?.statut === 'acompte' ? 'Acompte versé' :
                         'Non payé'}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => navigate(`/salles/${reservation.salle?._id}`)}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                      >
                        <FiEye />
                        <span>Voir la salle</span>
                      </button>

                      {reservation.statut === 'en_attente' && (
                        <>
                          <button
                            onClick={() => handleUpdateStatut(reservation._id, 'confirmee', `${reservation.client?.prenom} ${reservation.client?.nom}`)}
                            className="bg-green-100 hover:bg-green-200 text-green-700 px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                          >
                            <FiCheck />
                            <span>Confirmer</span>
                          </button>
                          <button
                            onClick={() => handleUpdateStatut(reservation._id, 'annulee', `${reservation.client?.prenom} ${reservation.client?.nom}`)}
                            className="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                          >
                            <FiX />
                            <span>Refuser</span>
                          </button>
                        </>
                      )}

                      {reservation.statut === 'confirmee' && (
                        <button
                          onClick={() => handleUpdateStatut(reservation._id, 'terminee', `${reservation.client?.prenom} ${reservation.client?.nom}`)}
                          className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                        >
                          <FiCheck />
                          <span>Marquer terminée</span>
                        </button>
                      )}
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

export default ReservationsSalles;
