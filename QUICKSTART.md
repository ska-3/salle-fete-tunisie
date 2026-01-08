# 🚀 Guide de Démarrage Rapide

## Étapes pour lancer le projet en 5 minutes

### 1️⃣ Installation des dépendances

```bash
# Backend
cd backend
npm install

# Frontend  
cd ../frontend
npm install
```

### 2️⃣ Configuration

```bash
# Créer le fichier .env dans backend/
cd backend
echo "PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/salle-fete-tunisie
JWT_SECRET=votre_secret_jwt_changez_moi_123456" > .env
```

### 3️⃣ Démarrer MongoDB

**Option A - Local:**
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongodb
# ou
brew services start mongodb-community
```

**Option B - MongoDB Atlas (Cloud):**
1. Créez un compte sur https://www.mongodb.com/cloud/atlas
2. Créez un cluster gratuit
3. Récupérez votre connection string
4. Remplacez MONGODB_URI dans .env

### 4️⃣ Lancer le projet

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 5️⃣ Ouvrir l'application

Ouvrez votre navigateur et allez sur: **http://localhost:3000**

## 🎯 Premiers pas

### Créer un compte:
1. Cliquez sur "S'inscrire"
2. Remplissez vos informations
3. Choisissez "Propriétaire" pour ajouter des salles

### Tester l'API:

**1. Créer un compte:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Testeur",
    "prenom": "Demo",
    "email": "demo@test.com",
    "telephone": "12345678",
    "motDePasse": "test123",
    "role": "proprietaire"
  }'
```

**2. Se connecter et récupérer le token:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@test.com",
    "motDePasse": "test123"
  }'
```

**3. Créer une salle (remplacez VOTRE_TOKEN):**
```bash
curl -X POST http://localhost:5000/api/salles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer VOTRE_TOKEN" \
  -d '{
    "nom": "Salle Paradise",
    "description": "Belle salle moderne avec tout le confort nécessaire pour vos événements. Climatisation, sono professionnelle, éclairage LED.",
    "adresse": {
      "rue": "10 Avenue Bourguiba",
      "ville": "Tunis",
      "codePostal": "1000"
    },
    "capacite": 200,
    "prixParJour": 1500,
    "equipements": ["Climatisation", "Sono", "Éclairage", "Parking", "Cuisine"],
    "typesSalle": ["Mariage", "Anniversaire", "Conférence"]
  }'
```

## ✅ Vérifications

### Backend fonctionne?
```bash
curl http://localhost:5000
# Devrait retourner: {"message":"🎉 API Réservation de Salles de Fête - Tunisie",...}
```

### MongoDB connecté?
Regardez les logs du backend, vous devriez voir:
```
✅ MongoDB connecté: localhost
```

### Frontend fonctionne?
Ouvrez http://localhost:3000 - vous devriez voir la page d'accueil

## 🔥 Commandes utiles

```bash
# Redémarrer le backend
cd backend
npm run dev

# Redémarrer le frontend  
cd frontend
npm run dev

# Réinstaller les dépendances (si problème)
rm -rf node_modules package-lock.json
npm install

# Voir les logs MongoDB
mongosh
show dbs
use salle-fete-tunisie
show collections
```

## ⚠️ Problèmes courants

**Port 5000 déjà utilisé:**
```bash
# Changez le PORT dans backend/.env
PORT=5001
```

**MongoDB ne se connecte pas:**
```bash
# Vérifiez que MongoDB est lancé
mongosh

# Ou utilisez MongoDB Atlas (cloud gratuit)
```

**Module introuvable:**
```bash
# Réinstallez les dépendances
npm install
```

---

🎉 **Félicitations!** Votre plateforme de réservation est maintenant prête!
