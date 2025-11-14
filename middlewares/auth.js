const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'ffr_radio_secret_key_2025_change_in_production';

const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Token manquant' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ error: 'Utilisateur non trouvé' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
};

const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    if (req.user.role !== role) {
      return res.status(403).json({ error: 'Accès refusé: permissions insuffisantes' });
    }

    next();
  };
};

const requireRootOrSelf = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Non authentifié' });
  }

  const targetUserId = parseInt(req.params.id);
  
  if (req.user.role === 'root' || req.user.id === targetUserId) {
    return next();
  }

  return res.status(403).json({ error: 'Accès refusé' });
};

module.exports = {
  authenticate,
  requireRole,
  requireRootOrSelf,
  JWT_SECRET
};
