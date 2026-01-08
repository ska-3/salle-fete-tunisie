# 🎉 Plateforme de Réservation de Salles de Fête - Tunisie

Une application web complète pour la réservation de salles de fête en Tunisie, développée avec React, Node.js, Express et MongoDB.

## 📋 Table des matières

- [Fonctionnalités](#fonctionnalités)
- [Technologies utilisées](#technologies-utilisées)
- [Structure du projet](#structure-du-projet)
- [Installation](#installation)
- [Configuration](#configuration)
- [Lancement du projet](#lancement-du-projet)
- [API REST Endpoints](#api-rest-endpoints)
- [Guide d'utilisation](#guide-dutilisation)

## ✨ Fonctionnalités

### Pour les Clients
- ✅ Inscription et connexion
- 🔍 Recherche de salles avec filtres (ville, capacité, prix, type d'événement)
- 📅 Réservation de salles
- 📋 Gestion des réservations
- ⭐ Avis et notations
- 👤 Gestion du profil

### Pour les Propriétaires
- ➕ Ajout de salles
- ✏️ Modification et suppression de salles
- 📊 Gestion des réservations
- 💬 Réponse aux avis clients

### Pour les Administrateurs
- 👥 Gestion des utilisateurs
- 🏢 Gestion des salles
- 📈 Vue d'ensemble des réservations

## 🛠 Technologies utilisées

### Backend
- **Node.js** - Environnement d'exécution JavaScript
- **Express.js** - Framework web
- **MongoDB** - Base de données NoSQL
- **Mongoose** - ODM pour MongoDB
- **JWT** - Authentification par token
- **bcryptjs** - Hashage des mots de passe
- **CORS** - Gestion des requêtes cross-origin

### Frontend
- **React 18** - Bibliothèque UI
- **Vite** - Build tool
- **React Router** - Navigation
- **Axios** - Client HTTP
- **TailwindCSS** - Framework CSS
- **React Icons** - Icônes
- **React Toastify** - Notifications

## 📁 Structure du projet

```
salle-fete-tunisie/
├── backend/
│   ├── config/
│   │   └── db.js                 # Configuration MongoDB
│   ├── controllers/
│   │   ├── authController.js     # Authentification
│   │   ├── salleController.js    # Gestion des salles
│   │   ├── reservationController.js
│   │   └── avisController.js     # Gestion des avis
│   ├── middleware/
│   │   ├── auth.js               # Middleware d'authentification
│   │   └── error.js              # Gestion des erreurs
│   ├── models/
│   │   ├── User.js               # Modèle utilisateur
│   │   ├── Salle.js              # Modèle salle
│   │   ├── Reservation.js        # Modèle réservation
│   │   └── Avis.js               # Modèle avis
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── salleRoutes.js
│   │   ├── reservationRoutes.js
│   │   └── avisRoutes.js
│   ├── .env.example              # Variables d'environnement
│   ├── package.json
│   └── server.js                 # Point d'entrée
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js          # Configuration Axios
    │   ├── components/
    │   │   └── Navbar.jsx        # Barre de navigation
    │   ├── context/
    │   │   └── AuthContext.jsx   # Contexte d'authentification
    │   ├── pages/
    │   │   ├── Home.jsx          # Page d'accueil
    │   │   ├── Login.jsx         # Connexion
    │   │   ├── Register.jsx      # Inscription
    │   │   └── SallesList.jsx    # Liste des salles
    │   ├── App.jsx               # Composant principal
    │   ├── main.jsx              # Point d'entrée
    │   └── index.css             # Styles globaux
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── postcss.config.js
```

## 🚀 Installation

### Prérequis

- Node.js (v18 ou supérieur)
- MongoDB (local ou Atlas)
- npm ou yarn
- Un éditeur de code (VS Code recommandé)

### Étapes d'installation

#### 1. Cloner ou télécharger le projet

```bash
# Si vous utilisez git
git clone <url-du-repo>
cd salle-fete-tunisie

# Ou créez simplement le dossier et copiez les fichiers
```

#### 2. Installation du Backend

```bash
cd backend
npm install
```

#### 3. Installation du Frontend

```bash
cd ../frontend
npm install
```

## ⚙️ Configuration

### Configuration du Backend

1. Créez un fichier `.env` dans le dossier `backend/` :

```bash
cd backend
cp .env.example .env
```

2. Modifiez le fichier `.env` avec vos configurations :

```env
PORT=5000
NODE_ENV=development

# MongoDB local
MONGODB_URI=mongodb://localhost:27017/salle-fete-tunisie

# Ou MongoDB Atlas
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/salle-fete-tunisie

# JWT Secret (générez une chaîne aléatoire sécurisée)
JWT_SECRET=votre_secret_jwt_super_securise_a_changer
```

### Configuration MongoDB

#### Option 1: MongoDB local

1. Installez MongoDB Community Edition
2. Démarrez le service MongoDB
3. Utilisez l'URI: `mongodb://localhost:27017/salle-fete-tunisie`

#### Option 2: MongoDB Atlas (Cloud - Gratuit)

1. Créez un compte sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Créez un cluster gratuit
3. Créez un utilisateur de base de données
4. Whitelist votre IP (ou 0.0.0.0/0 pour développement)
5. Récupérez votre connection string
6. Remplacez dans `.env`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/salle-fete-tunisie
```

## 🎬 Lancement du projet

### Méthode 1: Lancement séparé (Recommandé pour développement)

#### Terminal 1 - Backend:
```bash
cd backend
npm run dev
# Le serveur démarre sur http://localhost:5000
```

#### Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
# L'application démarre sur http://localhost:3000
```

### Méthode 2: Lancement en production

#### Backend:
```bash
cd backend
npm start
```

#### Frontend:
```bash
cd frontend
npm run build
npm run preview
```

## 📡 API REST Endpoints

### Authentification (`/api/auth`)

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/register` | Inscription | Non |
| POST | `/login` | Connexion | Non |
| GET | `/me` | Profil utilisateur | Oui |
| PUT | `/profile` | Mise à jour profil | Oui |

### Salles (`/api/salles`)

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| GET | `/` | Liste des salles | Non |
| GET | `/:id` | Détails d'une salle | Non |
| POST | `/` | Créer une salle | Oui (Propriétaire) |
| PUT | `/:id` | Modifier une salle | Oui (Propriétaire) |
| DELETE | `/:id` | Supprimer une salle | Oui (Propriétaire) |
| GET | `/:id/disponibilite` | Vérifier disponibilité | Non |

**Paramètres de recherche:**
- `ville` - Filtrer par ville
- `capaciteMin` - Capacité minimale
- `capaciteMax` - Capacité maximale
- `prixMin` - Prix minimum par jour
- `prixMax` - Prix maximum par jour
- `equipements` - Liste d'équipements (séparés par virgule)
- `typesSalle` - Types d'événements (séparés par virgule)

### Réservations (`/api/reservations`)

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| GET | `/` | Toutes les réservations | Oui (Admin) |
| POST | `/` | Créer une réservation | Oui |
| GET | `/mes-reservations` | Mes réservations | Oui |
| GET | `/:id` | Détails réservation | Oui |
| PUT | `/:id/statut` | Modifier statut | Oui |
| PUT | `/:id/annuler` | Annuler réservation | Oui |
| GET | `/salle/:salleId` | Réservations d'une salle | Oui (Propriétaire) |

### Avis (`/api/avis`)

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/` | Créer un avis | Oui |
| GET | `/salle/:salleId` | Avis d'une salle | Non |
| PUT | `/:id/reponse` | Répondre à un avis | Oui (Propriétaire) |
| DELETE | `/:id` | Supprimer un avis | Oui |

## 📖 Guide d'utilisation

### 1. Premier démarrage

1. Lancez MongoDB
2. Démarrez le backend: `cd backend && npm run dev`
3. Démarrez le frontend: `cd frontend && npm run dev`
4. Ouvrez http://localhost:3000

### 2. Créer un compte

1. Cliquez sur "S'inscrire"
2. Remplissez le formulaire
3. Choisissez le type de compte:
   - **Client**: Pour réserver des salles
   - **Propriétaire**: Pour proposer des salles

### 3. Ajouter une salle (Propriétaire)

Utilisez Postman ou cURL pour créer une salle:

```bash
curl -X POST http://localhost:5000/api/salles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer VOTRE_TOKEN" \
  -d '{
    "nom": "Salle Crystal Palace",
    "description": "Magnifique salle de réception avec vue panoramique sur la mer",
    "adresse": {
      "rue": "Avenue Habib Bourguiba",
      "ville": "Tunis",
      "codePostal": "1000"
    },
    "capacite": 300,
    "prixParJour": 2000,
    "equipements": ["Climatisation", "Sono", "Éclairage", "Parking"],
    "typesSalle": ["Mariage", "Fiançailles", "Anniversaire"]
  }'
```

### 4. Rechercher et réserver

1. Utilisez les filtres sur la page d'accueil
2. Parcourez les résultats
3. Cliquez sur une salle pour voir les détails
4. Réservez en choisissant vos dates

### 5. Tester l'API avec Postman

1. Téléchargez [Postman](https://www.postman.com/downloads/)
2. Importez la collection (créez vos requêtes)
3. Exemples de tests:

**Inscription:**
```json
POST http://localhost:5000/api/auth/register
{
  "nom": "Ben Ali",
  "prenom": "Ahmed",
  "email": "ahmed@example.com",
  "telephone": "12345678",
  "motDePasse": "password123",
  "role": "client"
}
```

**Connexion:**
```json
POST http://localhost:5000/api/auth/login
{
  "email": "ahmed@example.com",
  "motDePasse": "password123"
}
```

## 🔧 Développement avec VS Code

### Extensions recommandées:

1. **ES7+ React/Redux/React-Native snippets**
2. **Tailwind CSS IntelliSense**
3. **MongoDB for VS Code**
4. **Thunder Client** (alternative à Postman)
5. **Prettier - Code formatter**

### Configuration VS Code

Créez `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "tailwindCSS.experimental.classRegex": [
    ["clsx\\(([^)]*)\\)", "(?:'|\"|`)([^']*)(?:'|\"|`)"]
  ]
}
```

## 🐛 Résolution des problèmes

### Backend ne démarre pas

```bash
# Vérifier MongoDB
mongosh # ou mongo

# Vérifier les dépendances
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Frontend ne démarre pas

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Erreur CORS

Vérifiez que le backend utilise bien `cors()` dans `server.js`

### Erreur 401 (Non autorisé)

Vérifiez que le token JWT est bien envoyé dans le header Authorization

## 📝 Prochaines fonctionnalités

- [ ] Upload d'images pour les salles
- [ ] Système de paiement en ligne
- [ ] Chat entre client et propriétaire
- [ ] Calendrier de disponibilité
- [ ] Notifications par email
- [ ] Application mobile
- [ ] Dashboard analytics
- [ ] Export PDF des réservations

## 📄 Licence

Ce projet est sous licence MIT.

## 👥 Contributeurs

Développé avec ❤️ pour faciliter l'organisation d'événements en Tunisie.

---

**Besoin d'aide?** Ouvrez une issue ou contactez-nous!
