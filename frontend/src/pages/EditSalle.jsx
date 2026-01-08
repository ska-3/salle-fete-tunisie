import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { toast } from 'react-toastify';
import { FiSave, FiX } from 'react-icons/fi';

const EditSalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    disponible: true,
    politiqueAnnulation: ''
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

  useEffect(() => {
    fetchSalle();
  }, [id]);

  const fetchSalle = async () => {
    try {
      const { data } = await api.get(`/salles/${id}`);
      const salle = data.data;
      
      // Vérifier que l'utilisateur est le propriétaire
      if (salle.proprietaire._id !== user._id && user.role !== 'admin') {
        toast.error('Vous n\'êtes pas autorisé à modifier cette salle');
        navigate('/mes-salles');
        return;
      }

      setFormData({
        nom: salle.nom,
        description: salle.description,
        rue: salle.adresse.rue,
        ville: salle.adresse.ville,
        codePostal: salle.adresse.codePostal,
        capacite: salle.capacite,
        prixParJour: salle.prixParJour,
        equipements: salle.equipements || [],
        typesSalle: salle.typesSalle || [],
        disponible: salle.disponible,
        politiqueAnnulation: salle.politiqueAnnulation
      });
    } catch (error) {
      toast.error('Erreur lors du chargement de la salle');
      navigate('/mes-salles');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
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
    
    if (formData.equipements.length === 0) {
      toast.error('Sélectionnez au moins un équipement');
      return;
    }
    
    if (formData.typesSalle.length === 0) {
      toast.error('Sélectionnez au moins un type d\'événement');
      return;
    }

    setSaving(true);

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
        disponible: formData.disponible,
        politiqueAnnulation: formData.politiqueAnnulation
      };

      await api.put(`/salles/${id}`, salleData);
      
      toast.success('Salle modifiée avec succès !');
      navigate('/mes-salles');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la modification');
    } finally {
      setSaving(false);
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-md p-8">
          <h1 className="text-3xl font-display font-bold mb-8">Modifier la salle</h1>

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
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {formData.description.length} / 50 caractères minimum
                  </p>
                </div>

                <div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="disponible"
                      checked={formData.disponible}
                      onChange={handleChange}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Salle disponible pour les réservations
                    </span>
                  </label>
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
                  />
                </div>
              </div>
            </div>

            {/* Équipements */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Équipements *</h2>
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
              <h2 className="text-xl font-semibold mb-4">Types d'événements *</h2>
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
                disabled={saving}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50"
              >
                <FiSave />
                <span>{saving ? 'Enregistrement...' : 'Enregistrer les modifications'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditSalle;
