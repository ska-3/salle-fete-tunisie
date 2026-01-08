import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiMapPin, FiUsers, FiCalendar } from 'react-icons/fi';

const Home = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    ville: '',
    typeFete: '',
    capacite: ''
  });

  const villes = [
    'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Sfax', 'Sousse', 
    'Nabeul', 'Bizerte', 'Monastir', 'Mahdia'
  ];

  const typesFete = [
    'Mariage', 'Anniversaire', 'Fiançailles', 'Conférence', 
    'Séminaire', 'Concert', 'Événement corporatif'
  ];

  const handleSearch = () => {
    const queryParams = new URLSearchParams();
    if (searchParams.ville) queryParams.append('ville', searchParams.ville);
    if (searchParams.typeFete) queryParams.append('typesSalle', searchParams.typeFete);
    if (searchParams.capacite) queryParams.append('capaciteMin', searchParams.capacite);
    
    navigate(`/salles?${queryParams.toString()}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-display font-bold mb-6">
              Trouvez la Salle de Fête Parfaite
            </h1>
            <p className="text-xl md:text-2xl mb-12 text-primary-50">
              Des centaines de salles pour vos événements en Tunisie
            </p>

            {/* Search Box */}
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <select
                    value={searchParams.ville}
                    onChange={(e) => setSearchParams({...searchParams, ville: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Toutes les villes</option>
                    {villes.map(ville => (
                      <option key={ville} value={ville}>{ville}</option>
                    ))}
                  </select>
                </div>

                <div className="relative">
                  <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <select
                    value={searchParams.typeFete}
                    onChange={(e) => setSearchParams({...searchParams, typeFete: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Type d'événement</option>
                    {typesFete.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="relative">
                  <FiUsers className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="number"
                    placeholder="Capacité min."
                    value={searchParams.capacite}
                    onChange={(e) => setSearchParams({...searchParams, capacite: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                onClick={handleSearch}
                className="w-full mt-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center justify-center space-x-2 transition-colors"
              >
                <FiSearch />
                <span>Rechercher</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-display font-bold text-center mb-12 text-gray-900">
          Pourquoi Choisir FêteTunisie ?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiSearch className="text-3xl text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Recherche Facile</h3>
            <p className="text-gray-600">
              Trouvez rapidement la salle idéale avec nos filtres avancés
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiMapPin className="text-3xl text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Partout en Tunisie</h3>
            <p className="text-gray-600">
              Des salles dans toutes les régions de la Tunisie
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiCalendar className="text-3xl text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Réservation Simple</h3>
            <p className="text-gray-600">
              Réservez en quelques clics et gérez vos événements facilement
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-display font-bold mb-4 text-gray-900">
            Vous êtes propriétaire d'une salle ?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Rejoignez notre plateforme et augmentez votre visibilité
          </p>
          <button
            onClick={() => navigate('/register')}
            className="btn-primary text-lg"
          >
            Ajouter ma salle
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
