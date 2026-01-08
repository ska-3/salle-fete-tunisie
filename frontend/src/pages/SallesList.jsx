import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { FiMapPin, FiUsers, FiDollarSign, FiStar } from 'react-icons/fi';

const SallesList = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [salles, setSalles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    ville: searchParams.get('ville') || '',
    capaciteMin: searchParams.get('capaciteMin') || '',
    prixMax: searchParams.get('prixMax') || '',
    typesSalle: searchParams.get('typesSalle') || ''
  });

  useEffect(() => {
    fetchSalles();
  }, []);

  const fetchSalles = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams(filters).toString();
      const { data } = await api.get(`/salles?${queryParams}`);
      setSalles(data.data);
    } catch (error) {
      console.error('Erreur lors du chargement des salles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const handleSearch = () => {
    fetchSalles();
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
        <h1 className="text-4xl font-display font-bold mb-8">Nos Salles de Fête</h1>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              name="ville"
              placeholder="Ville"
              value={filters.ville}
              onChange={handleFilterChange}
              className="input-field"
            />
            <input
              type="number"
              name="capaciteMin"
              placeholder="Capacité min."
              value={filters.capaciteMin}
              onChange={handleFilterChange}
              className="input-field"
            />
            <input
              type="number"
              name="prixMax"
              placeholder="Prix max."
              value={filters.prixMax}
              onChange={handleFilterChange}
              className="input-field"
            />
            <button
              onClick={handleSearch}
              className="btn-primary"
            >
              Rechercher
            </button>
          </div>
        </div>

        {/* Results */}
        {salles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600">Aucune salle trouvée</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {salles.map((salle) => (
              <div
                key={salle._id}
                className="card overflow-hidden cursor-pointer transform hover:scale-105 transition-transform"
                onClick={() => navigate(`/salles/${salle._id}`)}
              >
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
                  <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full flex items-center space-x-1">
                    <FiStar className="text-yellow-500" />
                    <span className="font-semibold">{salle.notation?.moyenne?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{salle.nom}</h3>
                  
                  <div className="space-y-2 text-gray-600">
                    <div className="flex items-center space-x-2">
                      <FiMapPin className="text-primary-600" />
                      <span>{salle.adresse.ville}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <FiUsers className="text-primary-600" />
                      <span>{salle.capacite} personnes</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <FiDollarSign className="text-primary-600" />
                      <span className="font-semibold text-primary-600">
                        {salle.prixParJour} DT / jour
                      </span>
                    </div>
                  </div>

                  {salle.typesSalle && salle.typesSalle.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {salle.typesSalle.slice(0, 2).map((type, index) => (
                        <span
                          key={index}
                          className="bg-primary-100 text-primary-700 text-xs px-2 py-1 rounded"
                        >
                          {type}
                        </span>
                      ))}
                    </div>
                  )}

                  <button className="w-full mt-4 btn-primary">
                    Voir les détails
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SallesList;
