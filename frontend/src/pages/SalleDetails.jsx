import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from 'react-toastify';
import { FiMapPin, FiUsers, FiDollarSign, FiStar, FiCalendar, FiCheck } from 'react-icons/fi';

const SalleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [salle, setSalle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [disponible, setDisponible] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  useEffect(() => {
    fetchSalle();
  }, [id]);

  const fetchSalle = async () => {
    try {
      const { data } = await api.get(`/salles/${id}`);
      setSalle(data.data);
    } catch (error) {
      toast.error('Erreur lors du chargement de la salle');
      navigate('/salles');
    } finally {
      setLoading(false);
    }
  };

  const checkDisponibilite = async () => {
    if (!dateDebut || !dateFin) {
      toast.warning('Veuillez sélectionner les dates');
      return;
    }

    setCheckingAvailability(true);
    try {
      const { data } = await api.get(
        `/salles/${id}/disponibilite?dateDebut=${dateDebut}&dateFin=${dateFin}`
      );
      setDisponible(data.disponible);
      
      if (data.disponible) {
        toast.success('Salle disponible pour ces dates !');
      } else {
        toast.error('Salle non disponible pour ces dates');
      }
    } catch (error) {
      toast.error('Erreur lors de la vérification');
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleReserver = () => {
    if (!isAuthenticated) {
      toast.warning('Veuillez vous connecter pour réserver');
      navigate('/login');
      return;
    }

    if (!dateDebut || !dateFin) {
      toast.warning('Veuillez sélectionner les dates');
      return;
    }

    navigate('/reserver', { 
      state: { 
        salle: salle,
        dateDebut,
        dateFin 
      } 
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-primary-600">Chargement...</div>
      </div>
    );
  }

  if (!salle) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-gray-600">Salle non trouvée</div>
      </div>
    );
  }

  const nombreJours = dateDebut && dateFin 
    ? Math.ceil((new Date(dateFin) - new Date(dateDebut)) / (1000 * 60 * 60 * 24))
    : 0;
  const prixTotal = nombreJours * salle.prixParJour;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Images Gallery */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
          <div className="h-96 bg-gradient-to-r from-primary-400 to-primary-600">
            {salle.images && salle.images[0] ? (
              <img
                src={salle.images[0].url}
                alt={salle.nom}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white text-9xl">
                🎉
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title & Rating */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-4xl font-display font-bold text-gray-900 mb-2">
                    {salle.nom}
                  </h1>
                  <div className="flex items-center space-x-2 text-gray-600">
                    <FiMapPin className="text-primary-600" />
                    <span>{salle.adresse.rue}, {salle.adresse.ville} {salle.adresse.codePostal}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 bg-primary-100 px-4 py-2 rounded-full">
                  <FiStar className="text-yellow-500 text-xl" />
                  <span className="text-xl font-bold">{salle.notation?.moyenne?.toFixed(1) || '0.0'}</span>
                  <span className="text-gray-600">({salle.notation?.nombreAvis || 0} avis)</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-display font-bold mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed">{salle.description}</p>
            </div>

            {/* Caractéristiques */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-display font-bold mb-4">Caractéristiques</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <FiUsers className="text-2xl text-primary-600" />
                  <div>
                    <div className="text-sm text-gray-600">Capacité</div>
                    <div className="text-xl font-semibold">{salle.capacite} personnes</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <FiDollarSign className="text-2xl text-primary-600" />
                  <div>
                    <div className="text-sm text-gray-600">Prix par jour</div>
                    <div className="text-xl font-semibold text-primary-600">{salle.prixParJour} DT</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Équipements */}
            {salle.equipements && salle.equipements.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-2xl font-display font-bold mb-4">Équipements</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {salle.equipements.map((equipement, index) => (
                    <div key={index} className="flex items-center space-x-2 p-3 bg-primary-50 rounded-lg">
                      <FiCheck className="text-primary-600" />
                      <span>{equipement}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Types d'événements */}
            {salle.typesSalle && salle.typesSalle.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-2xl font-display font-bold mb-4">Types d'événements</h2>
                <div className="flex flex-wrap gap-2">
                  {salle.typesSalle.map((type, index) => (
                    <span
                      key={index}
                      className="bg-primary-600 text-white px-4 py-2 rounded-full"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Politique d'annulation */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-display font-bold mb-4">Politique d'annulation</h2>
              <p className="text-gray-700">{salle.politiqueAnnulation}</p>
            </div>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-xl p-6 sticky top-4">
              <div className="mb-6">
                <div className="text-3xl font-bold text-primary-600 mb-2">
                  {salle.prixParJour} DT
                  <span className="text-base text-gray-600 font-normal"> / jour</span>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date de début
                  </label>
                  <input
                    type="date"
                    value={dateDebut}
                    onChange={(e) => {
                      setDateDebut(e.target.value);
                      setDisponible(null);
                    }}
                    min={new Date().toISOString().split('T')[0]}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date de fin
                  </label>
                  <input
                    type="date"
                    value={dateFin}
                    onChange={(e) => {
                      setDateFin(e.target.value);
                      setDisponible(null);
                    }}
                    min={dateDebut || new Date().toISOString().split('T')[0]}
                    className="input-field"
                  />
                </div>

                <button
                  onClick={checkDisponibilite}
                  disabled={checkingAvailability || !dateDebut || !dateFin}
                  className="w-full btn-secondary disabled:opacity-50"
                >
                  {checkingAvailability ? 'Vérification...' : 'Vérifier la disponibilité'}
                </button>

                {disponible !== null && (
                  <div className={`p-4 rounded-lg ${disponible ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {disponible ? '✅ Disponible' : '❌ Non disponible'}
                  </div>
                )}
              </div>

              {nombreJours > 0 && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {salle.prixParJour} DT × {nombreJours} jour{nombreJours > 1 ? 's' : ''}
                    </span>
                    <span className="font-semibold">{prixTotal} DT</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary-600">{prixTotal} DT</span>
                  </div>
                </div>
              )}

              <button
                onClick={handleReserver}
                disabled={!dateDebut || !dateFin || disponible === false}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <FiCalendar />
                <span>Réserver maintenant</span>
              </button>

              <p className="text-sm text-gray-500 text-center mt-4">
                Vous ne serez pas débité maintenant
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalleDetails;
