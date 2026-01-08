# 📡 Documentation API REST

Base URL: `http://localhost:5000/api`

## Table des matières
- [Authentification](#authentification)
- [Salles](#salles)
- [Réservations](#réservations)
- [Avis](#avis)
- [Codes de statut](#codes-de-statut)

---

## 🔐 Authentification

### Inscription

**POST** `/auth/register`

Crée un nouveau compte utilisateur.

**Body:**
```json
{
  "nom": "Ben Ali",
  "prenom": "Ahmed",
  "email": "ahmed@example.com",
  "telephone": "12345678",
  "motDePasse": "password123",
  "role": "client" // ou "proprietaire"
}
```

**Réponse (201):**
```json
{
  "success": true,
  "data": {
    "_id": "65abc123...",
    "nom": "Ben Ali",
    "prenom": "Ahmed",
    "email": "ahmed@example.com",
    "telephone": "12345678",
    "role": "client",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Connexion

**POST** `/auth/login`

Connecte un utilisateur existant.

**Body:**
```json
{
  "email": "ahmed@example.com",
  "motDePasse": "password123"
}
```

**Réponse (200):**
```json
{
  "success": true,
  "data": {
    "_id": "65abc123...",
    "nom": "Ben Ali",
    "prenom": "Ahmed",
    "email": "ahmed@example.com",
    "role": "client",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Obtenir le profil

**GET** `/auth/me`

Récupère les informations de l'utilisateur connecté.

**Headers:**
```
Authorization: Bearer {token}
```

**Réponse (200):**
```json
{
  "success": true,
  "data": {
    "_id": "65abc123...",
    "nom": "Ben Ali",
    "prenom": "Ahmed",
    "email": "ahmed@example.com",
    "telephone": "12345678",
    "role": "client",
    "actif": true,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Mettre à jour le profil

**PUT** `/auth/profile`

Met à jour les informations du profil.

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "nom": "Nouveau Nom",
  "prenom": "Nouveau Prenom",
  "telephone": "87654321",
  "motDePasse": "newpassword123" // optionnel
}
```

---

## 🏢 Salles

### Liste des salles

**GET** `/salles`

Récupère la liste des salles avec filtres optionnels.

**Query Parameters:**
- `ville` (string) - Filtrer par ville
- `capaciteMin` (number) - Capacité minimale
- `capaciteMax` (number) - Capacité maximale
- `prixMin` (number) - Prix minimum par jour (DT)
- `prixMax` (number) - Prix maximum par jour (DT)
- `equipements` (string) - Liste séparée par virgules
- `typesSalle` (string) - Types d'événements séparés par virgules
- `page` (number) - Numéro de page (défaut: 1)
- `limit` (number) - Résultats par page (défaut: 10)

**Exemple:**
```
GET /salles?ville=Tunis&capaciteMin=100&prixMax=2000&page=1
```

**Réponse (200):**
```json
{
  "success": true,
  "count": 5,
  "total": 15,
  "pages": 2,
  "currentPage": 1,
  "data": [
    {
      "_id": "65def456...",
      "nom": "Salle Crystal Palace",
      "description": "Magnifique salle...",
      "adresse": {
        "rue": "Avenue Bourguiba",
        "ville": "Tunis",
        "codePostal": "1000"
      },
      "capacite": 300,
      "prixParJour": 2000,
      "images": [
        {"url": "...", "alt": "..."}
      ],
      "equipements": ["Climatisation", "Sono"],
      "typesSalle": ["Mariage", "Anniversaire"],
      "disponible": true,
      "proprietaire": {
        "_id": "...",
        "nom": "...",
        "prenom": "..."
      },
      "notation": {
        "moyenne": 4.5,
        "nombreAvis": 12
      }
    }
  ]
}
```

### Détails d'une salle

**GET** `/salles/:id`

Récupère les détails complets d'une salle.

**Réponse (200):**
```json
{
  "success": true,
  "data": {
    "_id": "65def456...",
    "nom": "Salle Crystal Palace",
    "description": "Magnifique salle de réception...",
    "adresse": {
      "rue": "Avenue Bourguiba",
      "ville": "Tunis",
      "codePostal": "1000",
      "coordonnees": {
        "latitude": 36.8065,
        "longitude": 10.1815
      }
    },
    "capacite": 300,
    "prixParJour": 2000,
    "images": [...],
    "equipements": [...],
    "typesSalle": [...],
    "disponible": true,
    "proprietaire": {...},
    "notation": {...},
    "politiqueAnnulation": "Annulation gratuite jusqu'à 7 jours avant"
  }
}
```

### Créer une salle

**POST** `/salles`

Crée une nouvelle salle (Propriétaire/Admin uniquement).

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "nom": "Salle Paradise",
  "description": "Belle salle moderne avec tout le confort nécessaire...",
  "adresse": {
    "rue": "10 Avenue Bourguiba",
    "ville": "Tunis",
    "codePostal": "1000",
    "coordonnees": {
      "latitude": 36.8065,
      "longitude": 10.1815
    }
  },
  "capacite": 200,
  "prixParJour": 1500,
  "images": [
    {
      "url": "https://example.com/image.jpg",
      "alt": "Vue principale"
    }
  ],
  "equipements": ["Climatisation", "Sono", "Éclairage", "Parking"],
  "typesSalle": ["Mariage", "Anniversaire", "Conférence"],
  "politiqueAnnulation": "Annulation gratuite jusqu'à 7 jours avant"
}
```

**Réponse (201):**
```json
{
  "success": true,
  "data": {
    "_id": "65ghi789...",
    "nom": "Salle Paradise",
    ...
  }
}
```

### Modifier une salle

**PUT** `/salles/:id`

Modifie une salle existante (Propriétaire/Admin uniquement).

**Headers:**
```
Authorization: Bearer {token}
```

**Body:** (mêmes champs que POST, tous optionnels)

### Supprimer une salle

**DELETE** `/salles/:id`

Supprime une salle (Propriétaire/Admin uniquement).

**Headers:**
```
Authorization: Bearer {token}
```

**Réponse (200):**
```json
{
  "success": true,
  "message": "Salle supprimée avec succès"
}
```

### Vérifier la disponibilité

**GET** `/salles/:id/disponibilite`

Vérifie si une salle est disponible pour des dates données.

**Query Parameters:**
- `dateDebut` (ISO date) - Date de début
- `dateFin` (ISO date) - Date de fin

**Exemple:**
```
GET /salles/65def456/disponibilite?dateDebut=2024-06-01&dateFin=2024-06-03
```

**Réponse (200):**
```json
{
  "success": true,
  "disponible": true,
  "reservations": 0
}
```

---

## 📅 Réservations

### Créer une réservation

**POST** `/reservations`

Crée une nouvelle réservation (authentification requise).

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "salle": "65def456...",
  "dateDebut": "2024-06-01T00:00:00.000Z",
  "dateFin": "2024-06-03T00:00:00.000Z",
  "nombrePersonnes": 150,
  "typeFete": "Mariage",
  "commentaire": "Mariage en soirée, besoin de décoration florale",
  "servicesSupplementaires": [
    {
      "nom": "DJ",
      "prix": 500
    }
  ]
}
```

**Réponse (201):**
```json
{
  "success": true,
  "data": {
    "_id": "65jkl012...",
    "salle": {...},
    "client": {...},
    "dateDebut": "2024-06-01T00:00:00.000Z",
    "dateFin": "2024-06-03T00:00:00.000Z",
    "nombrePersonnes": 150,
    "typeFete": "Mariage",
    "prixTotal": 4500,
    "statut": "en_attente",
    "commentaire": "...",
    "servicesSupplementaires": [...],
    "paiement": {
      "statut": "non_paye",
      "montantPaye": 0
    }
  }
}
```

### Mes réservations

**GET** `/reservations/mes-reservations`

Récupère toutes les réservations de l'utilisateur connecté.

**Headers:**
```
Authorization: Bearer {token}
```

**Réponse (200):**
```json
{
  "success": true,
  "count": 3,
  "data": [...]
}
```

### Détails d'une réservation

**GET** `/reservations/:id`

Récupère les détails d'une réservation.

**Headers:**
```
Authorization: Bearer {token}
```

### Modifier le statut

**PUT** `/reservations/:id/statut`

Modifie le statut d'une réservation (Propriétaire/Admin).

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "statut": "confirmee" // "en_attente" | "confirmee" | "annulee" | "terminee"
}
```

### Annuler une réservation

**PUT** `/reservations/:id/annuler`

Annule une réservation (Client uniquement).

**Headers:**
```
Authorization: Bearer {token}
```

**Réponse (200):**
```json
{
  "success": true,
  "message": "Réservation annulée avec succès",
  "data": {...}
}
```

### Réservations d'une salle

**GET** `/reservations/salle/:salleId`

Récupère toutes les réservations d'une salle (Propriétaire/Admin).

**Headers:**
```
Authorization: Bearer {token}
```

---

## ⭐ Avis

### Créer un avis

**POST** `/avis`

Laisse un avis sur une salle après une réservation terminée.

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "salle": "65def456...",
  "reservation": "65jkl012...",
  "note": 5,
  "commentaire": "Excellente salle, très bien équipée et propre!",
  "dateVisite": "2024-06-03T00:00:00.000Z"
}
```

**Réponse (201):**
```json
{
  "success": true,
  "data": {
    "_id": "65mno345...",
    "salle": {...},
    "client": {...},
    "note": 5,
    "commentaire": "...",
    "dateVisite": "..."
  }
}
```

### Avis d'une salle

**GET** `/avis/salle/:salleId`

Récupère tous les avis d'une salle.

**Réponse (200):**
```json
{
  "success": true,
  "count": 12,
  "data": [
    {
      "_id": "65mno345...",
      "client": {
        "nom": "Ben Ali",
        "prenom": "Ahmed"
      },
      "note": 5,
      "commentaire": "Excellente salle...",
      "dateVisite": "2024-06-03T00:00:00.000Z",
      "reponseProprietaire": {
        "texte": "Merci beaucoup!",
        "date": "2024-06-05T10:00:00.000Z"
      },
      "createdAt": "2024-06-04T08:30:00.000Z"
    }
  ]
}
```

### Répondre à un avis

**PUT** `/avis/:id/reponse`

Ajoute une réponse du propriétaire à un avis.

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "texte": "Merci beaucoup pour votre retour positif!"
}
```

### Supprimer un avis

**DELETE** `/avis/:id`

Supprime un avis (Auteur/Admin uniquement).

**Headers:**
```
Authorization: Bearer {token}
```

---

## 📊 Codes de statut

| Code | Signification |
|------|---------------|
| 200 | Succès |
| 201 | Créé avec succès |
| 400 | Requête invalide |
| 401 | Non autorisé (token manquant/invalide) |
| 403 | Interdit (permissions insuffisantes) |
| 404 | Ressource non trouvée |
| 500 | Erreur serveur |

## 🔑 Authentification

Pour les routes protégées, incluez le token JWT dans le header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Le token est retourné lors de l'inscription et de la connexion.

---

## 📝 Notes importantes

1. **Validation**: Tous les champs requis doivent être fournis
2. **Formats de dates**: Utilisez le format ISO 8601 (ex: 2024-06-01T00:00:00.000Z)
3. **Téléphone**: Format tunisien à 8 chiffres
4. **Prix**: En dinars tunisiens (DT)
5. **Capacité**: Nombre de personnes
