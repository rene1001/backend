const express = require('express');
const router = express.Router();
const Match = require('../models/Match');
const { authenticateToken } = require('./auth');

// Récupérer tous les matchs
router.get('/', async (req, res) => {
  try {
    const matches = await Match.find()
      .populate('team1')
      .populate('team2')
      .sort({ date: 1 });
    res.json(matches);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Récupérer un match par ID
router.get('/:id', async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('team1')
      .populate('team2');
    if (!match) return res.status(404).json({ message: 'Match non trouvé' });
    res.json(match);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Créer un nouveau match (admin seulement, sans demande d'autorisation supplémentaire)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Validation des données requises
    const { team1, team2, date, phase } = req.body;
    
    if (!team1 || !team2 || !date || !phase) {
      return res.status(400).json({ 
        message: 'Tous les champs obligatoires doivent être remplis (équipe 1, équipe 2, date, phase)' 
      });
    }
    
    // Vérifier que les équipes existent
    const Team = require('../models/Team');
    const team1Exists = await Team.findById(team1);
    const team2Exists = await Team.findById(team2);
    
    if (!team1Exists) {
      return res.status(400).json({ 
        message: 'L\'équipe 1 n\'existe pas' 
      });
    }
    
    if (!team2Exists) {
      return res.status(400).json({ 
        message: 'L\'équipe 2 n\'existe pas' 
      });
    }
    
    // Vérifier que les équipes sont différentes
    if (team1 === team2) {
      return res.status(400).json({ 
        message: 'Les deux équipes doivent être différentes' 
      });
    }
    
    // Vérifier que la date est valide
    const matchDate = new Date(date);
    const now = new Date();
    
    if (matchDate < now) {
      return res.status(400).json({ 
        message: 'La date du match ne peut pas être dans le passé' 
      });
    }
    
    // Vérifier si un match entre ces deux équipes existe déjà à la même date
    const existingMatch = await Match.findOne({
      $or: [
        { team1, team2, date: { $gte: new Date(date).setHours(0, 0, 0, 0), $lte: new Date(date).setHours(23, 59, 59, 999) } },
        { team1: team2, team2: team1, date: { $gte: new Date(date).setHours(0, 0, 0, 0), $lte: new Date(date).setHours(23, 59, 59, 999) } }
      ]
    });
    
    if (existingMatch) {
      return res.status(400).json({ 
        message: 'Un match entre ces deux équipes existe déjà à cette date' 
      });
    }
    
    const match = new Match(req.body);
    const newMatch = await match.save();
    res.status(201).json(newMatch);
  } catch (err) {
    console.error('Erreur lors de la création du match:', err);
    res.status(400).json({ message: err.message });
  }
});

// Mettre à jour un match (admin seulement, sans demande d'autorisation supplémentaire)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { team1, team2, date, phase, score1, score2, status } = req.body;
    
    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ message: 'Match non trouvé' });
    }
    
    // Vérifier que les équipes existent si elles sont modifiées
    if (team1 || team2) {
      const Team = require('../models/Team');
      if (team1) {
        const team1Exists = await Team.findById(team1);
        if (!team1Exists) {
          return res.status(400).json({ message: 'L\'équipe 1 n\'existe pas' });
        }
      }
      if (team2) {
        const team2Exists = await Team.findById(team2);
        if (!team2Exists) {
          return res.status(400).json({ message: 'L\'équipe 2 n\'existe pas' });
        }
      }
    }
    
    // Vérifier que les équipes sont différentes
    if (team1 && team2 && team1 === team2) {
      return res.status(400).json({ message: 'Les deux équipes doivent être différentes' });
    }
    
    const updatedMatch = await Match.findByIdAndUpdate(
      req.params.id,
      { team1, team2, date, phase, score1, score2, status },
      { new: true, runValidators: true }
    ).populate('team1').populate('team2');
    
    res.json(updatedMatch);
  } catch (err) {
    console.error('Erreur lors de la mise à jour du match:', err);
    res.status(400).json({ message: err.message });
  }
});

// Supprimer un match (admin seulement, sans demande d'autorisation supplémentaire)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const deletedMatch = await Match.findByIdAndDelete(req.params.id);
    if (!deletedMatch) {
      return res.status(404).json({ message: 'Match non trouvé' });
    }
    
    res.json({ message: 'Match supprimé avec succès' });
  } catch (err) {
    console.error('Erreur lors de la suppression du match:', err);
    res.status(500).json({ message: err.message });
  }
});

// Mettre à jour le score d'un match (admin seulement, sans demande d'autorisation supplémentaire)
router.put('/:id/score', authenticateToken, async (req, res) => {
  try {
    const { score1, score2 } = req.body;
    
    if (score1 === undefined || score2 === undefined) {
      return res.status(400).json({ message: 'Les scores des deux équipes sont requis' });
    }
    
    if (score1 < 0 || score2 < 0) {
      return res.status(400).json({ message: 'Les scores ne peuvent pas être négatifs' });
    }
    
    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ message: 'Match non trouvé' });
    }
    
    // Mettre à jour le score et le statut
    match.score1 = score1;
    match.score2 = score2;
    match.status = 'finished';
    match.finishedAt = new Date();
    
    await match.save();
    
    // Mettre à jour les statistiques des équipes
    const Team = require('../models/Team');
    const team1 = await Team.findById(match.team1);
    const team2 = await Team.findById(match.team2);
    
    if (team1 && team2) {
      // Mettre à jour les buts
      team1.goalsFor += score1;
      team1.goalsAgainst += score2;
      team2.goalsFor += score2;
      team2.goalsAgainst += score1;
      
      // Mettre à jour les victoires/défaites/nuls
      if (score1 > score2) {
        team1.wins += 1;
        team2.losses += 1;
      } else if (score1 < score2) {
        team2.wins += 1;
        team1.losses += 1;
      } else {
        team1.draws += 1;
        team2.draws += 1;
      }
      
      await team1.save();
      await team2.save();
    }
    
    const updatedMatch = await Match.findById(req.params.id)
      .populate('team1')
      .populate('team2');
    
    res.json(updatedMatch);
  } catch (err) {
    console.error('Erreur lors de la mise à jour du score:', err);
    res.status(400).json({ message: err.message });
  }
});

// Changer le statut d'un match (admin seulement, sans demande d'autorisation supplémentaire)
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    
    const validStatuses = ['scheduled', 'live', 'finished', 'cancelled', 'postponed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: 'Statut invalide. Doit être: scheduled, live, finished, cancelled, ou postponed' 
      });
    }
    
    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ message: 'Match non trouvé' });
    }
    
    match.status = status;
    if (status === 'live') {
      match.startedAt = new Date();
    } else if (status === 'finished') {
      match.finishedAt = new Date();
    }
    
    await match.save();
    
    const updatedMatch = await Match.findById(req.params.id)
      .populate('team1')
      .populate('team2');
    
    res.json(updatedMatch);
  } catch (err) {
    console.error('Erreur lors du changement de statut:', err);
    res.status(400).json({ message: err.message });
  }
});

// Rechercher des matchs par équipe, phase ou statut
router.get('/search', async (req, res) => {
  try {
    const { team, phase, status, date } = req.query;
    const filter = {};
    
    if (team) {
      filter.$or = [{ team1: team }, { team2: team }];
    }
    
    if (phase) {
      filter.phase = phase;
    }
    
    if (status) {
      filter.status = status;
    }
    
    if (date) {
      const searchDate = new Date(date);
      const startOfDay = new Date(searchDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(searchDate.setHours(23, 59, 59, 999));
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }
    
    const matches = await Match.find(filter)
      .populate('team1')
      .populate('team2')
      .sort({ date: 1 });
    
    res.json(matches);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;