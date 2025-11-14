# FFR Radio Backend

Système de gestion de diffusion radio avec Node.js, Express et PostgreSQL.

## 🚀 Démarrage rapide

Le serveur est déjà configuré et en cours d'exécution sur le port 5000.

**Utilisateur par défaut**: username: `admin`, password: `admin123`

### Accéder à l'API

- **API Base URL**: Utilisez l'URL fournie par Replit
- **Health Check**: `/health`
- **Login**: `POST /api/auth/login`

## 📚 Documentation

- **API complète**: Voir `API_DOCUMENTATION.md`
- **Spécification originale**: Voir `attached_assets/`

## 🗄️ Configuration de la base de données PostgreSQL

1. Cliquez sur l'icône **PostgreSQL** dans le panneau Tools de Replit
2. Créez une nouvelle base de données
3. Redémarrez le serveur
4. Exécutez: `npm run init-db`

Le serveur peut aussi fonctionner sans base de données pour les tests.

## 🎙️ Fonctionnalités principales

- ✅ Authentification JWT avec rôles (root, user)
- ✅ Gestion des utilisateurs, catégories, annonces, programmes
- ✅ Upload et diffusion de fichiers audio
- ✅ 3 créneaux de diffusion par jour (dif1, dif2, dif3)
- ✅ Incrémentation automatique des compteurs de diffusion
- ✅ Archivage automatique des annonces complétées
- ✅ Nettoyage automatique quotidien (2h00 AM)
- ✅ Logs Winston complets
- ✅ Statistiques de diffusion

## 📡 Endpoints API principaux

- **Auth**: `/api/auth/login`, `/api/auth/me`
- **Users**: `/api/users` (CRUD complet)
- **Categories**: `/api/categories` (CRUD complet)
- **Annonces**: `/api/annonces` (CRUD + upload audio)
- **Programmes**: `/api/programmes` (CRUD + diffusion)
- **Diffusion**: `/api/annonces/:id/play`
- **Stats**: `/api/stats`

## 🛠️ Scripts npm

```bash
npm start          # Démarrer le serveur
npm run init-db    # Initialiser la base de données
```

## ⚙️ Technologies

Node.js 20 • Express • PostgreSQL • JWT • bcrypt • Multer • Winston • node-cron

---

**Version**: 1.0.0 • **Dernière mise à jour**: 14 novembre 2025