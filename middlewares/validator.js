const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const userValidation = [
  body('username').trim().isLength({ min: 3, max: 50 }).withMessage('Le nom d\'utilisateur doit contenir entre 3 et 50 caractères'),
  body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères'),
  body('role').optional().isIn(['root', 'user']).withMessage('Le rôle doit être "root" ou "user"')
];

const categoryValidation = [
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Le nom de la catégorie est requis (max 100 caractères)')
];

const annonceValidation = [
  body('title').trim().isLength({ min: 1, max: 255 }).withMessage('Le titre est requis (max 255 caractères)'),
  body('category_id').isInt({ min: 1 }).withMessage('L\'ID de catégorie doit être un entier positif'),
  body('nbrPrev').optional().isInt({ min: 0 }).withMessage('nbrPrev doit être un entier positif')
];

const programmeValidation = [
  body('annonce_id').isInt({ min: 1 }).withMessage('L\'ID de l\'annonce doit être un entier positif'),
  body('date').isDate().withMessage('La date doit être au format YYYY-MM-DD'),
  body('dif1').optional().isBoolean().withMessage('dif1 doit être un booléen'),
  body('dif2').optional().isBoolean().withMessage('dif2 doit être un booléen'),
  body('dif3').optional().isBoolean().withMessage('dif3 doit être un booléen')
];

module.exports = {
  validate,
  userValidation,
  categoryValidation,
  annonceValidation,
  programmeValidation
};
