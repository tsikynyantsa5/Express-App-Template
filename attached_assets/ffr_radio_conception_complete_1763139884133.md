# FFR Radio – Conception Backend Node.js + MySQL (Version Complète)

## 1. Introduction

Ce document décrit la conception backend complète pour le projet FFR Radio, avec :

- Gestion des utilisateurs et rôles (`root` et `user`)
- Gestion des catégories d’annonces
- Gestion des annonces et programmes
- Diffusion automatique avec incrémentation du nombre de diffusions
- Historique et archivage
- Frontend React simple et interactif
- Optimisations backend pour sécurité et performance

**Technologies utilisées :**

- Backend : Node.js + Express
- Base de données : MySQL
- Frontend : React
- Stockage des fichiers audio : serveur local ou cloud

---

## 2. Architecture globale

```
Frontend (React)
      │
      ▼
Backend (Node.js + Express)
      │
      ▼
Base de données (MySQL)
      │
      ▼
Stockage fichiers audio (serveur)
```

- Backend expose des **API REST sécurisées par JWT**.
- Frontend responsive, thème vert végétation.
- Les fichiers audio sont stockés sur le serveur avec accès sécurisé.

---

## 3. Organisation du backend

```
/routes        --> endpoints REST (auth, user, annonce, programme)
/controllers   --> logique métier (CRUD, diffusion, archivage)
/models        --> définition MySQL tables et relations
/middlewares   --> auth JWT, rôle, validation
/services      --> diffusion audio, nettoyage automatique, logs
/utils         --> helpers, validation, formatage dates
```

- Cette organisation facilite l’évolutivité et la maintenance.

---

## 4. Tables MySQL et relations

### 4.1 User

| Champ       | Type                 | Description                   |
|------------|--------------------|-------------------------------|
| id         | INT PK AUTO_INCREMENT | Identifiant unique            |
| username   | VARCHAR(50) UNIQUE  | Nom utilisateur               |
| password   | VARCHAR(255)        | Mot de passe hashé            |
| role       | ENUM('root','user') | Rôle utilisateur              |
| created_at | DATETIME            | Date de création              |
| updated_at | DATETIME            | Date dernière modification    |

### 4.2 Category

| Champ       | Type                 | Description                  |
|------------|--------------------|-------------------------------|
| id         | INT PK AUTO_INCREMENT | Identifiant                  |
| name       | VARCHAR(100)        | Nom catégorie                 |
| created_at | DATETIME            | Date de création             |
| updated_at | DATETIME            | Date dernière modification   |

### 4.3 Annonce

| Champ       | Type                 | Description                   |
|------------|--------------------|-------------------------------|
| id         | INT PK AUTO_INCREMENT | Identifiant unique            |
| title      | VARCHAR(255)        | Titre de l’annonce            |
| category_id| INT FK → Category(id)| Catégorie associée           |
| audio_file | VARCHAR(255)        | Chemin fichier audio          |
| nbrPrev    | INT DEFAULT 0       | Nombre total de diffusions prévues |
| nbrDone    | INT DEFAULT 0       | Nombre de diffusions effectuées    |
| isArchived | BOOLEAN DEFAULT FALSE| True si archivé               |
| created_at | DATETIME DEFAULT CURRENT_TIMESTAMP | Date de création  |
| updated_at | DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | Date dernière modification |

### 4.4 Programme

| Champ        | Type                 | Description                   |
|-------------|--------------------|-------------------------------|
| id          | INT PK AUTO_INCREMENT | Identifiant unique            |
| annonce_id  | INT FK → Annonce(id) | Annonce associée              |
| date        | DATE                 | Date programmée               |
| dif1        | BOOLEAN DEFAULT FALSE| Créneau planifié              |
| dif1_done   | BOOLEAN DEFAULT FALSE| Créneau déjà diffusé          |
| dif2        | BOOLEAN DEFAULT FALSE| Créneau planifié              |
| dif2_done   | BOOLEAN DEFAULT FALSE| Créneau déjà diffusé          |
| dif3        | BOOLEAN DEFAULT FALSE| Créneau planifié              |
| dif3_done   | BOOLEAN DEFAULT FALSE| Créneau déjà diffusé          |
| created_at  | DATETIME DEFAULT CURRENT_TIMESTAMP | Date de création  |
| updated_at  | DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | Date dernière modification |

### Relations entre tables

```
User (root/user)
   │
   ├── Category (root)
   │
   ├── Annonce
   │       ├── nbrPrev, nbrDone
   │       └── audio_file
   │
   └── Programme
           ├── date
           ├── dif1 / dif1_done
           ├── dif2 / dif2_done
           └── dif3 / dif3_done
```

---

## 5. Workflow Backend

### 5.1 Authentification
- Endpoint `/api/login` → JWT  
- Middleware vérifie rôle (`root` ou `user`)  
- Bcrypt pour hachage mot de passe  

### 5.2 Gestion utilisateurs
- CRUD complet pour root  
- Endpoint `/api/user/password` pour modifier mot de passe  

### 5.3 Gestion catégories
- CRUD complet pour root uniquement  

### 5.4 Gestion annonces
- CRUD pour tous utilisateurs  
- nbrDone incrémenté automatiquement lors diffusion  
- Archivage automatique  

### 5.5 Gestion programmes
- CRUD pour tous utilisateurs  
- Créneaux dif1/dif2/dif3 + état difX_done  
- Suppression après 15 jours  

### 5.6 Diffusion
- Endpoint `/api/annonces/:id/play?slot=difX`  
- Vérifications :  
  - Créneau planifié (`difX=true`)  
  - Pas encore diffusé (`difX_done=false`)  
- Lecture audio via service Node.js  
- Mise à jour : `difX_done = true`, `Annonce.nbrDone++`  
- Lock temporaire pour éviter diffusion simultanée  

### 5.7 Archivage et nettoyage
- Cron Node.js quotidien :  
  - Supprime fichiers audio >15 jours  
  - Supprime programmes >15 jours  
  - Conserve annonces comme archive  

### 5.8 Logs et monitoring
- Logger chaque diffusion (winston)  
- Endpoint `/api/stats` : nbr total diffusions, diffusions par catégorie, créneaux utilisés  

---

## 6. Workflow Frontend (React)

### Pages principales
1. Login  
2. Tableau de bord annonces  
   - Affiche nbrDone / nbrPrev  
   - Bouton **Diffuser** pour créneau actif non diffusé  
3. Gestion programmes  
   - Création / modification  
   - Statut : Diffusé ✅ / Pas encore ⏳ / Non planifié ❌  
4. Catégories (root uniquement)  
5. Profil utilisateur → changer mot de passe  

### UI
- Thème vert végétation  
- Feedback visuel clair pour chaque créneau  
- Boutons désactivés si créneau déjà diffusé ou non planifié  

---

## 7. Nettoyage automatique et archivage
- Fichiers audio + programmes : supprime après 15 jours  
- Annonces : archivées pour historique  
- Créneaux difX_done : conserve l’état diffusé pour feedback UI  

---

## 8. Optimisations backend
- Index sur les colonnes utilisées pour filtrage (`annonce_id`, `date`)  
- Transactions pour diffusion : lock → update difX_done → nbrDone++ → commit  
- Sécurité : validation input, JWT, bcrypt, limitation upload audio  
- Peu d’utilisateurs simultanés (≤5) → pas besoin de scalabilité complexe  

---

## 9. Conclusion
- Backend Node.js + Express fiable, sécurisé et performant  
- Base MySQL bien structurée et maintenable  
- Frontend React moderne et responsive  
- Gestion complète de la diffusion, archivage et nettoyage automatique

