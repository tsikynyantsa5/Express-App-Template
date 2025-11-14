-- Script d'initialisation de la base de données FFR Radio (PostgreSQL)

-- Table User
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(10) NOT NULL DEFAULT 'user' CHECK (role IN ('root', 'user')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour username et role
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Table Category
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour name
CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name);

-- Table Annonce
CREATE TABLE IF NOT EXISTS annonces (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  audio_file VARCHAR(255),
  nbrPrev INTEGER DEFAULT 0,
  nbrDone INTEGER DEFAULT 0,
  isArchived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour category_id, isArchived et created_at
CREATE INDEX IF NOT EXISTS idx_annonces_category ON annonces(category_id);
CREATE INDEX IF NOT EXISTS idx_annonces_archived ON annonces(isArchived);
CREATE INDEX IF NOT EXISTS idx_annonces_created ON annonces(created_at);

-- Table Programme
CREATE TABLE IF NOT EXISTS programmes (
  id SERIAL PRIMARY KEY,
  annonce_id INTEGER NOT NULL REFERENCES annonces(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  dif1 BOOLEAN DEFAULT FALSE,
  dif1_done BOOLEAN DEFAULT FALSE,
  dif2 BOOLEAN DEFAULT FALSE,
  dif2_done BOOLEAN DEFAULT FALSE,
  dif3 BOOLEAN DEFAULT FALSE,
  dif3_done BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour annonce_id et date
CREATE INDEX IF NOT EXISTS idx_programmes_annonce ON programmes(annonce_id);
CREATE INDEX IF NOT EXISTS idx_programmes_date ON programmes(date);
CREATE INDEX IF NOT EXISTS idx_programmes_annonce_date ON programmes(annonce_id, date);

-- Créer un utilisateur root par défaut (mot de passe: admin123)
-- Hash bcrypt de 'admin123' avec salt de 10 rounds
INSERT INTO users (username, password, role) 
VALUES ('admin', '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'root')
ON CONFLICT (username) DO NOTHING;

-- Créer quelques catégories par défaut
INSERT INTO categories (name) VALUES 
  ('Actualités'),
  ('Musique'),
  ('Publicité'),
  ('Sport'),
  ('Culture')
ON CONFLICT DO NOTHING;

-- Fonction pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers pour updated_at
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_users_updated_at') THEN
        CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_categories_updated_at') THEN
        CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_annonces_updated_at') THEN
        CREATE TRIGGER update_annonces_updated_at BEFORE UPDATE ON annonces
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_programmes_updated_at') THEN
        CREATE TRIGGER update_programmes_updated_at BEFORE UPDATE ON programmes
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END$$;
