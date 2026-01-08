import { useState } from 'react';
import api from '../api/axios';
import { toast } from 'react-toastify';
import { FiUpload, FiX, FiImage } from 'react-icons/fi';

const ImageUpload = ({ salleId, images, onImagesUpdated }) => {
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + images.length > 5) {
      toast.error('Maximum 5 images par salle');
      return;
    }

    // Vérifier la taille des fichiers (5MB max)
    const oversized = files.filter(file => file.size > 5 * 1024 * 1024);
    if (oversized.length > 0) {
      toast.error('Certaines images dépassent 5MB');
      return;
    }

    setSelectedFiles(files);

    // Créer les URLs de prévisualisation
    const urls = files.map(file => URL.createObjectURL(file));
    setPreviewUrls(urls);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.warning('Sélectionnez au moins une image');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      selectedFiles.forEach(file => {
        formData.append('images', file);
      });

      const { data } = await api.post(`/upload/salle/${salleId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Images uploadées avec succès !');
      setSelectedFiles([]);
      setPreviewUrls([]);
      onImagesUpdated(data.data.images);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'upload');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (imageId, publicId) => {
    if (!window.confirm('Supprimer cette image ?')) return;

    try {
      await api.delete(`/upload/salle/${salleId}/image/${imageId}`);
      toast.success('Image supprimée');
      onImagesUpdated(images.filter(img => img._id !== imageId));
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const cancelSelection = () => {
    setSelectedFiles([]);
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    setPreviewUrls([]);
  };

  return (
    <div className="space-y-6">
      {/* Images existantes */}
      {images && images.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Images actuelles ({images.length}/5)</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((image, index) => (
              <div key={image._id || index} className="relative group">
                <img
                  src={image.url}
                  alt={`Image ${index + 1}`}
                  className="w-full h-48 object-cover rounded-lg"
                />
                <button
                  onClick={() => handleDelete(image._id, image.public_id)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <FiX />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Zone d'upload */}
      {images.length < 5 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">
            Ajouter des images ({5 - images.length} restantes)
          </h3>

          {/* Prévisualisation des fichiers sélectionnés */}
          {previewUrls.length > 0 && (
            <div className="mb-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                {previewUrls.map((url, index) => (
                  <div key={index} className="relative">
                    <img
                      src={url}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-48 object-cover rounded-lg border-2 border-primary-500"
                    />
                  </div>
                ))}
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="btn-primary flex items-center space-x-2 disabled:opacity-50"
                >
                  <FiUpload />
                  <span>{uploading ? 'Upload...' : 'Uploader ces images'}</span>
                </button>
                <button
                  onClick={cancelSelection}
                  disabled={uploading}
                  className="btn-secondary"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}

          {/* Input de sélection */}
          {previewUrls.length === 0 && (
            <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-500 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <FiImage className="text-6xl text-gray-400 mb-4" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Cliquez pour choisir</span> ou glissez-déposez
                </p>
                <p className="text-xs text-gray-500">
                  PNG, JPG, WEBP jusqu'à 5MB (max {5 - images.length} images)
                </p>
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                disabled={uploading}
              />
            </label>
          )}
        </div>
      )}

      {images.length >= 5 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">
            ✅ Vous avez atteint le maximum de 5 images. Supprimez-en une pour en ajouter d'autres.
          </p>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
