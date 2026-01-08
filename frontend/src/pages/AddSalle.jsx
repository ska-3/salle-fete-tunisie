import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from 'react-toastify';
import { FiSave, FiX } from 'react-icons/fi';

const AddSalle = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    rue: '',
    ville: '',
    codePostal: '',
    capacite: '',
    prixParJour: '',
    equipements: [],
    typesSalle: [],
    politiqueAnnulation: 'Annulation gratuite jusqu\'à 7 jours avant l\'événement'
  });

  const villes = [
    'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Sfax', 'Sousse', 'Nabeul',
    'Bizerte', 'Monastir', 'Mahdia', 'Gabès', 'Médenine', 'Gafsa', 'Kairouan',
    'Kasserine', 'Jendouba', 'Béja', 'Siliana', 'Kef', 'Zaghouan', 'Tozeur',
    'Tataouine', 'Kébili', 'Sidi Bouzid'
  ];

  const equipementsList = [
    'Climatisation', 'Chauffage', 'Sono', 'Éclairage', 'Scène', 'Cuisine',
    'Parking', 'Jardin', 'Piscine', 'Wifi', 'Projecteur', 'Tables', 'Chaises',
    'Décoration', 'Toilettes', 'Accès handicapés'
  ];

  const typesSalleList = [
    'Mariage', 'Anniversaire', 'Conférence', 'Séminaire', 'Concert',
    'Exposition', 'Fiançailles', 'Baptême', 'Événement corporatif'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCheckbox = (name, value) => {
    setFormData(prev => {
      const currentArray = prev[name];
      const isChecked = currentArray.includes(value);
      
      return {
        ...prev,
        [name]: isChecked
          ? currentArray.filter(item => item !== value)
          : [...currentArray, value]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (formData.equipements.length === 0) {
      toast.error('Sélectionnez au moins un équipement');
      return;
    }
    
    if (formData.typesSalle.length === 0) {
      toast.error('Sélectionnez au moins un type d\'événement');
      return;
    }

    setLoading(true);

    try {
      const salleData = {
        nom: formData.nom,
        description: formData.description,
        adresse: {
          rue: formData.rue,
          ville: formData.ville,
          codePostal: formData.codePostal
        },
        capacite: parseInt(formData.capacite),
        prixParJour: parseFloat(formData.prixParJour),
        equipements: formData.equipements,
        typesSalle: formData.typesSalle,
        politiqueAnnulation: formData.politiqueAnnulation
      };

      await api.post('/salles', salleData);
      
      toast.success('Salle ajoutée avec succès !');
      navigate('/mes-salles');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'ajout de la salle');
    } finally {
      setLoading(false);
    }
  };

  // Vérifier que l'utilisateur est propriétaire
  if (user?.role !== 'proprietaire' && user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Accès refusé</h2>
          <p className="text-gray-600 mb-6">Vous devez être propriétaire pour ajouter une salle</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-md p-8">
          <h1 className="text-3xl font-display font-bold mb-8">Ajouter une nouvelle salle</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Informations de base */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Informations de base</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom de la salle *
                  </label>
                  <input
                    type="text"
                    name="nom"
                    required
                    value={formData.nom}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Ex: Salle Paradise"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description * (minimum 50 caractères)
                  </label>
                  <textarea
                    name="description"
                    required
                    rows="4"
                    minLength="50"
                    value={formData.description}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Décrivez votre salle en détail..."
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {formData.description.length} / 50 caractères minimum
                  </p>
                </div>
              </div>
            </div>

            {/* Adresse */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Adresse</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rue *
                  </label>
                  <input
                    type="text"
                    name="rue"
                    required
                    value={formData.rue}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Ex: 10 Avenue Bourguiba"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ville *
                  </label>
                  <select
                    name="ville"
                    required
                    value={formData.ville}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="">Sélectionnez une ville</option>
                    {villes.map(ville => (
                      <option key={ville} value={ville}>{ville}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Code postal *
                  </label>
                  <input
                    type="text"
                    name="codePostal"
                    required
                    value={formData.codePostal}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Ex: 1000"
                  />
                </div>
              </div>
            </div>

            {/* Capacité et Prix */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Tarification</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Capacité (nombre de personnes) *
                  </label>
                  <input
                    type="number"
                    name="capacite"
                    required
                    min="10"
                    value={formData.capacite}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Ex: 200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prix par jour (DT) *
                  </label>
                  <input
                    type="number"
                    name="prixParJour"
                    required
                    min="0"
                    step="0.01"
                    value={formData.prixParJour}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Ex: 1500"
                  />
                </div>
              </div>
            </div>

            {/* Équipements */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Équipements * (sélectionnez au moins 1)</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {equipementsList.map(equipement => (
                  <label key={equipement} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.equipements.includes(equipement)}
                      onChange={() => handleCheckbox('equipements', equipement)}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm">{equipement}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Types d'événements */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Types d'événements * (sélectionnez au moins 1)</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {typesSalleList.map(type => (
                  <label key={type} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.typesSalle.includes(type)}
                      onChange={() => handleCheckbox('typesSalle', type)}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Politique d'annulation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Politique d'annulation
              </label>
              <textarea
                name="politiqueAnnulation"
                rows="2"
                value={formData.politiqueAnnulation}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            {/* Boutons */}
            <div className="flex items-center justify-end space-x-4 pt-6 border-t">
              <button
                type="button"
                onClick={() => navigate('/mes-salles')}
                className="btn-secondary flex items-center space-x-2"
              >
                <FiX />
                <span>Annuler</span>
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50"
              >
                <FiSave />
                <span>{loading ? 'Enregistrement...' : 'Enregistrer'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddSalle;
