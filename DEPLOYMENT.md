# 🚀 Guide de Déploiement

Ce guide vous aidera à déployer votre application en production.

## Options de déploiement

### Option 1: Déploiement sur Render (Recommandé - Gratuit)

#### Backend

1. **Créez un compte sur [Render](https://render.com)**

2. **Créez un nouveau Web Service**
   - Connectez votre repo GitHub/GitLab
   - Ou uploadez directement les fichiers

3. **Configuration:**
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**:
     ```
     NODE_ENV=production
     MONGODB_URI=your_mongodb_atlas_uri
     JWT_SECRET=your_secret_key
     PORT=5000
     ```

4. **Déployez!**

#### Frontend

1. **Créez un nouveau Static Site**

2. **Configuration:**
   - **Build Command**: `npm run build`
   - **Publish Directory**: `dist`
   - **Environment Variables**:
     ```
     VITE_API_URL=https://your-backend.onrender.com/api
     ```

3. **Modifiez `frontend/src/api/axios.js`:**
   ```javascript
   const api = axios.create({
     baseURL: import.meta.env.VITE_API_URL || '/api'
   });
   ```

---

### Option 2: Déploiement sur Heroku

#### Backend

```bash
# Installer Heroku CLI
npm install -g heroku

# Se connecter
heroku login

# Créer une app
cd backend
heroku create nom-de-votre-app-backend

# Ajouter MongoDB Atlas
heroku addons:create mongolab:sandbox

# Variables d'environnement
heroku config:set JWT_SECRET=votre_secret
heroku config:set NODE_ENV=production

# Déployer
git push heroku main
```

#### Frontend

```bash
cd frontend
heroku create nom-de-votre-app-frontend

# Ajouter buildpack
heroku buildpacks:add heroku/nodejs

# Variables d'environnement
heroku config:set VITE_API_URL=https://nom-backend.herokuapp.com/api

# Ajouter script build dans package.json
"scripts": {
  "start": "vite preview --port $PORT",
  "heroku-postbuild": "npm run build"
}

# Déployer
git push heroku main
```

---

### Option 3: Déploiement sur Vercel (Frontend) + Render (Backend)

#### Backend sur Render
(Voir Option 1)

#### Frontend sur Vercel

1. **Installez Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Déployez:**
   ```bash
   cd frontend
   vercel
   ```

3. **Variables d'environnement sur Vercel:**
   - Allez sur vercel.com → votre projet → Settings → Environment Variables
   - Ajoutez: `VITE_API_URL=https://your-backend.onrender.com/api`

---

### Option 4: VPS (DigitalOcean, AWS, etc.)

#### Prérequis
- Serveur Ubuntu 20.04+
- Node.js 18+
- MongoDB
- Nginx
- SSL Certificate (Let's Encrypt)

#### Installation

```bash
# Mise à jour du système
sudo apt update && sudo apt upgrade -y

# Installer Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Installer MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod

# Installer Nginx
sudo apt install nginx -y

# Installer PM2 pour gérer Node.js
sudo npm install -g pm2
```

#### Configuration Backend

```bash
# Cloner le projet
cd /var/www
git clone votre-repo.git
cd votre-repo/backend

# Installer les dépendances
npm install

# Créer .env
nano .env
# Ajoutez vos variables

# Lancer avec PM2
pm2 start server.js --name api-salle-fete
pm2 save
pm2 startup
```

#### Configuration Frontend

```bash
cd /var/www/votre-repo/frontend

# Installer les dépendances
npm install

# Build
npm run build

# Les fichiers sont dans dist/
```

#### Configuration Nginx

```bash
sudo nano /etc/nginx/sites-available/salle-fete
```

Ajoutez:
```nginx
# Backend
server {
    listen 80;
    server_name api.votredomaine.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Frontend
server {
    listen 80;
    server_name votredomaine.com www.votredomaine.com;
    root /var/www/votre-repo/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Activez la configuration:
```bash
sudo ln -s /etc/nginx/sites-available/salle-fete /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### SSL avec Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d votredomaine.com -d www.votredomaine.com -d api.votredomaine.com
```

---

## Configuration MongoDB Atlas (Production)

1. **Créez un cluster sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)**

2. **Configuration réseau:**
   - Whitelist IP: `0.0.0.0/0` (ou IPs spécifiques)

3. **Créez un utilisateur:**
   - Database User → Add New User
   - Donnez un nom et mot de passe sécurisés

4. **Connection String:**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/salle-fete-tunisie?retryWrites=true&w=majority
   ```

---

## Checklist avant déploiement

### Backend ✅

- [ ] Variables d'environnement configurées
- [ ] MongoDB Atlas configuré
- [ ] JWT_SECRET changé (valeur sécurisée)
- [ ] CORS configuré pour le domaine frontend
- [ ] Logs de production activés
- [ ] Rate limiting ajouté (optionnel)
- [ ] Tests effectués

### Frontend ✅

- [ ] URL API mise à jour
- [ ] Build de production testé (`npm run build`)
- [ ] Variables d'environnement configurées
- [ ] Tests de navigation effectués
- [ ] Performance optimisée

### Sécurité ✅

- [ ] HTTPS activé (SSL)
- [ ] Mots de passe hashés
- [ ] Tokens JWT sécurisés
- [ ] Validation des entrées
- [ ] Rate limiting
- [ ] Headers de sécurité (Helmet.js)

---

## Monitoring et Maintenance

### Logs avec PM2

```bash
# Voir les logs
pm2 logs

# Redémarrer
pm2 restart api-salle-fete

# Monitoring
pm2 monit
```

### Backup MongoDB

```bash
# Backup
mongodump --uri="mongodb+srv://..." --out=/backup/$(date +%Y%m%d)

# Restore
mongorestore --uri="mongodb+srv://..." /backup/20240615
```

### Mise à jour

```bash
# Backend
cd /var/www/votre-repo/backend
git pull
npm install
pm2 restart api-salle-fete

# Frontend
cd /var/www/votre-repo/frontend
git pull
npm install
npm run build
```

---

## 🔥 Optimisations Production

### Backend

1. **Compression:**
   ```bash
   npm install compression
   ```
   ```javascript
   import compression from 'compression';
   app.use(compression());
   ```

2. **Rate Limiting:**
   ```bash
   npm install express-rate-limit
   ```
   ```javascript
   import rateLimit from 'express-rate-limit';
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000,
     max: 100
   });
   app.use('/api', limiter);
   ```

3. **Helmet (Sécurité):**
   ```bash
   npm install helmet
   ```
   ```javascript
   import helmet from 'helmet';
   app.use(helmet());
   ```

### Frontend

1. **Lazy Loading:**
   ```javascript
   const SallesList = lazy(() => import('./pages/SallesList'));
   ```

2. **Image Optimization:**
   - Utilisez WebP
   - Compressez les images
   - Lazy load images

---

## Support

Pour toute question sur le déploiement:
- Consultez la documentation officielle de chaque plateforme
- Ouvrez une issue sur GitHub
- Contactez l'équipe support

Bon déploiement! 🚀
