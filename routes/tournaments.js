const express = require('express');
const router = express.Router();
const Tournament = require('../models/Tournament');
const { authenticateToken } = require('./auth');

// Récupérer tous les tournois
router.get('/', async (req, res) => {
  try {
    const tournaments = await Tournament.find();
    res.json(tournaments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Récupérer un tournoi par ID
router.get('/:id', async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ message: 'Tournoi non trouvé' });
    res.json(tournament);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Créer un nouveau tournoi (admin seulement, sans demande d'autorisation supplémentaire)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Validation des données requises
    const { name, finaleDate, nextPhaseDate, nextPhaseName, totalTeams } = req.body;
    
    if (!name || !finaleDate || !nextPhaseDate || !nextPhaseName || !totalTeams) {
      return res.status(400).json({ 
        message: 'Tous les champs obligatoires doivent être remplis (nom, date de finale, date de prochaine phase, nom de prochaine phase, nombre total d\'équipes)' 
      });
    }
    
    // Vérifier si un tournoi avec le même nom existe déjà
    const existingTournament = await Tournament.findOne({ name });
    if (existingTournament) {
      return res.status(400).json({ 
        message: 'Un tournoi avec ce nom existe déjà' 
      });
    }
    
    // Vérifier que les dates sont valides
    const finaleDateObj = new Date(finaleDate);
    const nextPhaseDateObj = new Date(nextPhaseDate);
    const now = new Date();
    
    if (finaleDateObj < now) {
      return res.status(400).json({ 
        message: 'La date de finale ne peut pas être dans le passé' 
      });
    }
    
    if (nextPhaseDateObj > finaleDateObj) {
      return res.status(400).json({ 
        message: 'La date de la prochaine phase doit être avant la date de finale' 
      });
    }
    
    const tournament = new Tournament(req.body);
    const newTournament = await tournament.save();
    res.status(201).json(newTournament);
  } catch (err) {
    console.error('Erreur lors de la création du tournoi:', err);
    res.status(400).json({ message: err.message });
  }
});

// Mettre à jour un tournoi (admin seulement, sans demande d'autorisation supplémentaire)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, finaleDate, nextPhaseDate, nextPhaseName, totalTeams, status } = req.body;
    
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      return res.status(404).json({ message: 'Tournoi non trouvé' });
    }
    
    // Vérifier si un tournoi avec le même nom existe déjà (sauf le tournoi actuel)
    if (name) {
      const existingTournament = await Tournament.findOne({ name, _id: { $ne: req.params.id } });
      if (existingTournament) {
        return res.status(400).json({ message: 'Un tournoi avec ce nom existe déjà' });
      }
    }
    
    // Vérifier que les dates sont valides
    if (finaleDate) {
      const finaleDateObj = new Date(finaleDate);
      const now = new Date();
      if (finaleDateObj < now) {
        return res.status(400).json({ message: 'La date de finale ne peut pas être dans le passé' });
      }
    }
    
    if (nextPhaseDate && finaleDate) {
      const nextPhaseDateObj = new Date(nextPhaseDate);
      const finaleDateObj = new Date(finaleDate);
      if (nextPhaseDateObj > finaleDateObj) {
        return res.status(400).json({ message: 'La date de la prochaine phase doit être avant la date de finale' });
      }
    }
    
    const updatedTournament = await Tournament.findByIdAndUpdate(
      req.params.id,
      { name, finaleDate, nextPhaseDate, nextPhaseName, totalTeams, status },
      { new: true, runValidators: true }
    );
    
    res.json(updatedTournament);
  } catch (err) {
    console.error('Erreur lors de la mise à jour du tournoi:', err);
    res.status(400).json({ message: err.message });
  }
});

// Supprimer un tournoi (admin seulement, sans demande d'autorisation supplémentaire)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Vérifier si le tournoi a des matchs associés
    const Match = require('../models/Match');
    const matchesInTournament = await Match.find({ tournament: req.params.id });
    
    if (matchesInTournament.length > 0) {
      return res.status(400).json({ 
        message: 'Impossible de supprimer ce tournoi car il a des matchs associés' 
      });
    }
    
    const deletedTournament = await Tournament.findByIdAndDelete(req.params.id);
    if (!deletedTournament) {
      return res.status(404).json({ message: 'Tournoi non trouvé' });
    }
    
    res.json({ message: 'Tournoi supprimé avec succès' });
  } catch (err) {
    console.error('Erreur lors de la suppression du tournoi:', err);
    res.status(500).json({ message: err.message });
  }
});

// Passer à la phase suivante d'un tournoi (nécessite des droits d'administrateur)
router.put('/:id/phase', authenticateToken, async (req, res) => {
  try {
    const { nextPhaseName, nextPhaseDate } = req.body;
    
    if (!nextPhaseName || !nextPhaseDate) {
      return res.status(400).json({ 
        message: 'Le nom et la date de la prochaine phase sont requis' 
      });
    }
    
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      return res.status(404).json({ message: 'Tournoi non trouvé' });
    }
    
    // Vérifier que la date est valide
    const nextPhaseDateObj = new Date(nextPhaseDate);
    const now = new Date();
    if (nextPhaseDateObj < now) {
      return res.status(400).json({ message: 'La date de la prochaine phase ne peut pas être dans le passé' });
    }
    
    tournament.nextPhaseName = nextPhaseName;
    tournament.nextPhaseDate = nextPhaseDate;
    tournament.currentPhase = nextPhaseName;
    
    await tournament.save();
    
    res.json(tournament);
  } catch (err) {
    console.error('Erreur lors du passage à la phase suivante:', err);
    res.status(400).json({ message: err.message });
  }
});

// Rechercher des tournois par nom ou statut
router.get('/search', async (req, res) => {
  try {
    const { q, status } = req.query;
    const filter = {};
    
    if (q) {
      filter.name = { $regex: q, $options: 'i' };
    }
    
    if (status) {
      filter.status = status;
    }
    
    const tournaments = await Tournament.find(filter).sort({ finaleDate: 1 });
    res.json(tournaments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Inscription d'une équipe à un tournoi
router.post('/:id/register', authenticateToken, async (req, res) => {
  try {
    const { teamId } = req.body;
    
    if (!teamId) {
      return res.status(400).json({ message: 'ID de l\'équipe requis' });
    }
    
    // Vérifier si le tournoi existe
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) {
      return res.status(404).json({ message: 'Tournoi non trouvé' });
    }
    
    // Vérifier si le tournoi est en phase d'inscription
    if (tournament.status !== 'Inscriptions') {
      return res.status(400).json({ message: 'Les inscriptions pour ce tournoi sont fermées' });
    }
    
    // Vérifier si le nombre maximum d'équipes est atteint
    if (tournament.teamsRegistered >= tournament.totalTeams) {
      return res.status(400).json({ message: 'Le nombre maximum d\'équipes est atteint' });
    }
    
    // Vérifier si l'équipe existe
    const Team = require('../models/Team');
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Équipe non trouvée' });
    }
    
    // Vérifier si l'utilisateur est le propriétaire de l'équipe
    if (team.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Vous n\'êtes pas autorisé à inscrire cette équipe' });
    }
    
    // Vérifier si l'équipe est déjà inscrite
    if (tournament.registeredTeams && tournament.registeredTeams.includes(teamId)) {
      return res.status(400).json({ message: 'Cette équipe est déjà inscrite au tournoi' });
    }
    
    // Ajouter l'équipe au tournoi
    if (!tournament.registeredTeams) {
      tournament.registeredTeams = [];
    }
    tournament.registeredTeams.push(teamId);
    tournament.teamsRegistered += 1;
    
    await tournament.save();
    
    res.json({ 
      message: 'Inscription au tournoi réussie', 
      tournament: tournament 
    });
  } catch (err) {
    console.error('Erreur lors de l\'inscription au tournoi:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;