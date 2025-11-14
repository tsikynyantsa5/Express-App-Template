const Programme = require('../models/Programme');
const Annonce = require('../models/Annonce');

const createProgramme = async (req, res) => {
  try {
    const { annonce_id, date, dif1, dif2, dif3 } = req.body;

    const annonce = await Annonce.findById(annonce_id);
    if (!annonce) {
      return res.status(404).json({ error: 'Annonce non trouvée' });
    }

    const existing = await Programme.findByAnnonceAndDate(annonce_id, date);
    if (existing) {
      return res.status(400).json({ error: 'Un programme existe déjà pour cette annonce à cette date' });
    }

    const programmeId = await Programme.create(annonce_id, date, dif1, dif2, dif3);
    const programme = await Programme.findById(programmeId);

    res.status(201).json({
      message: 'Programme créé avec succès',
      programme
    });
  } catch (error) {
    console.error('Erreur création programme:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const getAllProgrammes = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let programmes;
    if (startDate && endDate) {
      programmes = await Programme.getByDateRange(startDate, endDate);
    } else {
      programmes = await Programme.getAll();
    }

    res.json({ programmes });
  } catch (error) {
    console.error('Erreur récupération programmes:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const getProgramme = async (req, res) => {
  try {
    const programme = await Programme.findById(req.params.id);
    
    if (!programme) {
      return res.status(404).json({ error: 'Programme non trouvé' });
    }

    res.json({ programme });
  } catch (error) {
    console.error('Erreur récupération programme:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const updateProgramme = async (req, res) => {
  try {
    const { dif1, dif2, dif3 } = req.body;
    
    const success = await Programme.update(req.params.id, dif1, dif2, dif3);
    
    if (!success) {
      return res.status(404).json({ error: 'Programme non trouvé' });
    }

    const programme = await Programme.findById(req.params.id);
    res.json({
      message: 'Programme mis à jour avec succès',
      programme
    });
  } catch (error) {
    console.error('Erreur mise à jour programme:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const deleteProgramme = async (req, res) => {
  try {
    const success = await Programme.delete(req.params.id);
    
    if (!success) {
      return res.status(404).json({ error: 'Programme non trouvé' });
    }

    res.json({ message: 'Programme supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression programme:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

module.exports = {
  createProgramme,
  getAllProgrammes,
  getProgramme,
  updateProgramme,
  deleteProgramme
};
