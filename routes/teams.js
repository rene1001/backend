const express = require('express');
const router = express.Router();
const Team = require('../models/Team');
const { authenticateToken, isAdmin } = require('./auth');

// Récupérer toutes les équipes
router.get('/', async (req, res) => {
  try {
    const teams = await Team.find().sort({ wins: -1 });
    res.json(teams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Récupérer une équipe par ID
router.get('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: 'Équipe non trouvée' });
    res.json(team);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Créer une nouvelle équipe (accessible à tous les utilisateurs authentifiés)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Validation des données requises
    const { name, country } = req.body;
    
    if (!name || !country) {
      return res.status(400).json({ 
        message: 'Le nom et le pays de l\'équipe sont requis' 
      });
    }
    
    // Vérifier si une équipe avec le même nom existe déjà
    const existingTeam = await Team.findOne({ name });
    if (existingTeam) {
      return res.status(400).json({ 
        message: 'Une équipe avec ce nom existe déjà' 
      });
    }
    
    const team = new Team({
      ...req.body,
      createdBy: req.user.id // Ajouter l'ID de l'utilisateur qui crée l'équipe
    });
    const newTeam = await team.save();
    res.status(201).json(newTeam);
  } catch (err) {
    console.error('Erreur lors de la création de l\'équipe:', err);
    res.status(400).json({ message: err.message });
  }
});

// Mettre à jour une équipe (nécessite des droits d'administrateur)
router.put('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { name, country, wins, losses, draws, goalsFor, goalsAgainst } = req.body;
    
    // Vérifier si une équipe avec le même nom existe déjà (sauf l'équipe actuelle)
    if (name) {
      const existingTeam = await Team.findOne({ name, _id: { $ne: req.params.id } });
      if (existingTeam) {
        return res.status(400).json({ 
          message: 'Une équipe avec ce nom existe déjà' 
        });
      }
    }
    
    const updatedTeam = await Team.findByIdAndUpdate(
      req.params.id,
      { name, country, wins, losses, draws, goalsFor, goalsAgainst },
      { new: true, runValidators: true }
    );
    
    if (!updatedTeam) {
      return res.status(404).json({ message: 'Équipe non trouvée' });
    }
    
    res.json(updatedTeam);
  } catch (err) {
    console.error('Erreur lors de la mise à jour de l\'équipe:', err);
    res.status(400).json({ message: err.message });
  }
});

// Supprimer une équipe (nécessite des droits d'administrateur)
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    // Vérifier si l'équipe est impliquée dans des matchs
    const Match = require('../models/Match');
    const matchesWithTeam = await Match.find({
      $or: [{ team1: req.params.id }, { team2: req.params.id }]
    });
    
    if (matchesWithTeam.length > 0) {
      return res.status(400).json({ 
        message: 'Impossible de supprimer cette équipe car elle est impliquée dans des matchs' 
      });
    }
    
    const deletedTeam = await Team.findByIdAndDelete(req.params.id);
    if (!deletedTeam) {
      return res.status(404).json({ message: 'Équipe non trouvée' });
    }
    
    res.json({ message: 'Équipe supprimée avec succès' });
  } catch (err) {
    console.error('Erreur lors de la suppression de l\'équipe:', err);
    res.status(500).json({ message: err.message });
  }
});

// Mettre à jour les statistiques d'une équipe (nécessite des droits d'administrateur)
router.put('/:id/stats', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { wins, losses, draws, goalsFor, goalsAgainst } = req.body;
    
    const updatedTeam = await Team.findByIdAndUpdate(
      req.params.id,
      { wins, losses, draws, goalsFor, goalsAgainst },
      { new: true, runValidators: true }
    );
    
    if (!updatedTeam) {
      return res.status(404).json({ message: 'Équipe non trouvée' });
    }
    
    res.json(updatedTeam);
  } catch (err) {
    console.error('Erreur lors de la mise à jour des statistiques:', err);
    res.status(400).json({ message: err.message });
  }
});

// Rechercher des équipes par nom ou pays
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ message: 'Le paramètre de recherche "q" est requis' });
    }
    
    const teams = await Team.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { country: { $regex: q, $options: 'i' } }
      ]
    }).sort({ wins: -1 });
    
    res.json(teams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;