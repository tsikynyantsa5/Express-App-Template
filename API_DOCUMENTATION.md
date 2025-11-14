# FFR Radio - Documentation API

## Authentification

Toutes les routes (sauf `/api/auth/login`) nécessitent un token JWT dans le header:
```
Authorization: Bearer <token>
```

### POST /api/auth/login
Connexion utilisateur
```json
Request:
{
  "username": "admin",
  "password": "admin123"
}

Response:
{
  "message": "Connexion réussie",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "admin",
    "role": "root"
  }
}
```

### GET /api/auth/me
Obtenir les informations de l'utilisateur connecté

---

## Utilisateurs (Root uniquement sauf password)

### POST /api/users
Créer un utilisateur (root)
```json
{
  "username": "user1",
  "password": "password123",
  "role": "user"
}
```

### GET /api/users
Lister tous les utilisateurs (root)

### GET /api/users/:id
Obtenir un utilisateur (root ou soi-même)

### PUT /api/users/:id
Modifier un utilisateur (root)

### PUT /api/users/:id/password
Changer son mot de passe (root ou soi-même)
```json
{
  "currentPassword": "old_password",
  "newPassword": "new_password"
}
```

### DELETE /api/users/:id
Supprimer un utilisateur (root)

---

## Catégories

### POST /api/categories (root uniquement)
Créer une catégorie
```json
{
  "name": "Actualités"
}
```

### GET /api/categories
Lister toutes les catégories

### GET /api/categories/:id
Obtenir une catégorie

### PUT /api/categories/:id (root uniquement)
Modifier une catégorie

### DELETE /api/categories/:id (root uniquement)
Supprimer une catégorie

---

## Annonces

### POST /api/annonces
Créer une annonce (avec fichier audio)
```
FormData:
- title: "Annonce importante"
- category_id: 1
- nbrPrev: 10
- audio: [fichier audio]
```

### GET /api/annonces
Lister les annonces (query: ?archived=true pour inclure archivées)

### GET /api/annonces/:id
Obtenir une annonce

### PUT /api/annonces/:id
Modifier une annonce (peut inclure nouveau fichier audio)

### PUT /api/annonces/:id/archive
Archiver une annonce

### DELETE /api/annonces/:id
Supprimer une annonce

---

## Programmes

### POST /api/programmes
Créer un programme
```json
{
  "annonce_id": 1,
  "date": "2025-11-15",
  "dif1": true,
  "dif2": false,
  "dif3": true
}
```

### GET /api/programmes
Lister les programmes (query: ?startDate=2025-11-01&endDate=2025-11-30)

### GET /api/programmes/:id
Obtenir un programme

### PUT /api/programmes/:id
Modifier un programme

### DELETE /api/programmes/:id
Supprimer un programme

---

## Diffusion

### POST /api/annonces/:id/play
Diffuser une annonce
```json
{
  "programmeId": 1,
  "slot": "dif1"
}
```

### GET /api/stats
Obtenir les statistiques de diffusion

---

## Nettoyage

### POST /api/cleanup (root uniquement)
Lancer le nettoyage manuel

---

## Utilisateur par défaut

- **Username**: admin
- **Password**: admin123
- **Role**: root
