import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit, FiTrash2, FiMapPin, FiUsers, FiDollarSign, FiEye } from 'react-icons/fi';

const MesSalles = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [salles, setSalles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'proprietaire' && user?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchMesSalles();
  }, [user]);

  const fetchMesSalles = async () => {
    try {
      const { data } = await api.get(`/salles/proprietaire/${user._id}`);
      setSalles(data.data);
    } catch (error) {
      toast.error('Erreur lors du chargement de vos salles');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, nom) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${nom}" ?`)) {
      return;
    }

    try {
      await api.delete(`/salles/${id}`);
      toast.success('Salle supprimée avec succès');
      setSalles(salles.filter(salle => salle._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-display font-bold text-gray-900">Mes Salles</h1>
            <p className="text-gray-600 mt-2">Gérez vos salles de fête</p>
          </div>
          <button
            onClick={() => navigate('/ajouter-salle')}
            className="btn-primary flex items-center space-x-2"
          >
            <FiPlus />
            <span>Ajouter une salle</span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">Total de salles</div>
            <div className="text-3xl font-bold text-primary-600">{salles.length}</div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">Salles disponibles</div>
            <div className="text-3xl font-bold text-green-600">
              {salles.filter(s => s.disponible).length}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-sm text-gray-600 mb-1">Capacité totale</div>
            <div className="text-3xl font-bold text-blue-600">
              {salles.reduce((acc, s) => acc + s.capacite, 0)}
            </div>
          </div>
        </div>

        {/* Salles List */}
        {salles.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <div className="text-6xl mb-4">🏢</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Aucune salle pour le moment
            </h2>
            <p className="text-gray-600 mb-6">
              Commencez par ajouter votre première salle
            </p>
            <button
              onClick={() => navigate('/ajouter-salle')}
              className="btn-primary"
            >
              Ajouter ma première salle
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {salles.map(salle => (
              <div
                key={salle._id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow"
              >
                {/* Image */}
                <div className="h-48 bg-gradient-to-r from-primary-400 to-primary-600 relative">
                  {salle.images && salle.images[0] ? (
                    <img
                      src={salle.images[0].url}
                      alt={salle.nom}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-6xl">
                      🎉
                    </div>
                  )}
                  <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold ${
                    salle.disponible 
                      ? 'bg-green-500 text-white' 
                      : 'bg-red-500 text-white'
                  }`}>
                    {salle.disponible ? 'Disponible' : 'Non disponible'}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-3">{salle.nom}</h3>
                  
                  <div className="space-y-2 text-gray-600 mb-4">
                    <div className="flex items-center space-x-2">
                      <FiMapPin className="text-primary-600" />
                      <span className="text-sm">{salle.adresse.ville}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <FiUsers className="text-primary-600" />
                      <span className="text-sm">{salle.capacite} personnes</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <FiDollarSign className="text-primary-600" />
                      <span className="font-semibold text-primary-600">
                        {salle.prixParJour} DT / jour
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => navigate(`/salles/${salle._id}`)}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                    >
                      <FiEye />
                      <span>Voir</span>
                    </button>
                    <button
                      onClick={() => navigate(`/modifier-salle/${salle._id}`)}
                      className="flex-1 bg-primary-100 hover:bg-primary-200 text-primary-700 py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                    >
                      <FiEdit />
                      <span>Modifier</span>
                    </button>
                    <button
                      onClick={() => handleDelete(salle._id, salle.nom)}
                      className="bg-red-100 hover:bg-red-200 text-red-700 py-2 px-4 rounded-lg transition-colors"
                    >
                      <FiTrash2 />
                    </button>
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

export default MesSalles;
