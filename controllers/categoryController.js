const Category = require('../models/Category');

const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    const categoryId = await Category.create(name);
    const category = await Category.findById(categoryId);

    res.status(201).json({
      message: 'Catégorie créée avec succès',
      category
    });
  } catch (error) {
    console.error('Erreur création catégorie:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.getAll();
    res.json({ categories });
  } catch (error) {
    console.error('Erreur récupération catégories:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const getCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({ error: 'Catégorie non trouvée' });
    }

    res.json({ category });
  } catch (error) {
    console.error('Erreur récupération catégorie:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { name } = req.body;
    
    const success = await Category.update(req.params.id, name);
    
    if (!success) {
      return res.status(404).json({ error: 'Catégorie non trouvée' });
    }

    const category = await Category.findById(req.params.id);
    res.json({
      message: 'Catégorie mise à jour avec succès',
      category
    });
  } catch (error) {
    console.error('Erreur mise à jour catégorie:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const success = await Category.delete(req.params.id);
    
    if (!success) {
      return res.status(404).json({ error: 'Catégorie non trouvée' });
    }

    res.json({ message: 'Catégorie supprimée avec succès' });
  } catch (error) {
    console.error('Erreur suppression catégorie:', error);
    
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ 
        error: 'Impossible de supprimer cette catégorie car elle est utilisée par des annonces' 
      });
    }
    
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

module.exports = {
  createCategory,
  getAllCategories,
  getCategory,
  updateCategory,
  deleteCategory
};
