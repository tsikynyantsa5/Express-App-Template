# FFR Radio – Conception Backend Node.js + MySQL

## 1. Introduction

Ce document décrit la **conception backend** pour le projet FFR Radio, incluant :

- Gestion des utilisateurs et rôles
- Gestion des catégories d’annonces
- Gestion des annonces et programmes
- Diffusion automatique des créneaux
- Historique et archivage
- Frontend simple avec React pour interaction utilisateur
- Optimisations backend pour performance et sécurité

**Technologies :**
- Backend : Node.js + Express
- Base de données : MySQL
- Frontend : React
- Stockage fichiers audio : serveur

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

- Backend expose des **API REST sécurisées par JWT**
- Frontend responsive, thème vert
- Tous les fichiers audio sont stockés sur le serveur

---

## 3. Tables MySQL

-- Code SQL pour créer la base de données vide

```sql
CREATE DATABASE ffr_radio;
USE ffr_radio;

-- Table User
CREATE TABLE User (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('root','user') NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table Category
CREATE TABLE Category (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table Annonce
CREATE TABLE Annonce (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category_id INT NOT NULL,
    audio_file VARCHAR(255),
    nbrPrev INT DEFAULT 0,
    nbrDone INT DEFAULT 0,
    isArchived BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES Category(id) ON DELETE CASCADE
);

-- Table Programme
CREATE TABLE Programme (
    id INT AUTO_INCREMENT PRIMARY KEY,
    annonce_id INT NOT NULL,
    date DATE NOT NULL,
    dif1 BOOLEAN DEFAULT FALSE,
    dif1_done BOOLEAN DEFAULT FALSE,
    dif2 BOOLEAN DEFAULT FALSE,
    dif2_done BOOLEAN DEFAULT FALSE,
    dif3 BOOLEAN DEFAULT FALSE,
    dif3_done BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (annonce_id) REFERENCES Annonce(id) ON DELETE CASCADE
);
```

