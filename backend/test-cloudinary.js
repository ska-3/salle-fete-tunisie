import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

console.log('🔍 Test Cloudinary:');
console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
console.log('API Key:', process.env.CLOUDINARY_API_KEY);

// Test de connexion
cloudinary.api.ping()
  .then(result => {
    console.log('✅ Cloudinary connecté avec succès !');
    console.log(result);
  })
  .catch(error => {
    console.log('❌ Erreur Cloudinary:', error.message);
  });