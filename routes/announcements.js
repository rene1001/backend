const express = require('express');
const router = express.Router();
const Announcement = require('../models/Announcement');
const { authenticateToken } = require('./auth');

// Récupérer toutes les annonces
router.get('/', async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ date: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Récupérer une annonce par ID
router.get('/:id', async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) return res.status(404).json({ message: 'Annonce non trouvée' });
    res.json(announcement);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Créer une nouvelle annonce (admin seulement, sans demande d'autorisation supplémentaire)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Validation des données requises
    const { title, content } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ 
        message: 'Le titre et le contenu de l\'annonce sont requis' 
      });
    }
    
    // Vérifier la longueur du titre et du contenu
    if (title.length < 3 || title.length > 100) {
      return res.status(400).json({ 
        message: 'Le titre doit contenir entre 3 et 100 caractères' 
      });
    }
    
    if (content.length < 10) {
      return res.status(400).json({ 
        message: 'Le contenu doit contenir au moins 10 caractères' 
      });
    }
    
    const announcement = new Announcement(req.body);
    const newAnnouncement = await announcement.save();
    res.status(201).json(newAnnouncement);
  } catch (err) {
    console.error('Erreur lors de la création de l\'annonce:', err);
    res.status(400).json({ message: err.message });
  }
});

// Mettre à jour une annonce (admin seulement, sans demande d'autorisation supplémentaire)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { title, content, isImportant } = req.body;
    
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Annonce non trouvée' });
    }
    
    // Vérifier la longueur du titre et du contenu
    if (title && (title.length < 3 || title.length > 100)) {
      return res.status(400).json({ 
        message: 'Le titre doit contenir entre 3 et 100 caractères' 
      });
    }
    
    if (content && content.length < 10) {
      return res.status(400).json({ 
        message: 'Le contenu doit contenir au moins 10 caractères' 
      });
    }
    
    const updatedAnnouncement = await Announcement.findByIdAndUpdate(
      req.params.id,
      { title, content, isImportant, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    
    res.json(updatedAnnouncement);
  } catch (err) {
    console.error('Erreur lors de la mise à jour de l\'annonce:', err);
    res.status(400).json({ message: err.message });
  }
});

// Supprimer une annonce (admin seulement, sans demande d'autorisation supplémentaire)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const deletedAnnouncement = await Announcement.findByIdAndDelete(req.params.id);
    if (!deletedAnnouncement) {
      return res.status(404).json({ message: 'Annonce non trouvée' });
    }
    
    res.json({ message: 'Annonce supprimée avec succès' });
  } catch (err) {
    console.error('Erreur lors de la suppression de l\'annonce:', err);
    res.status(500).json({ message: err.message });
  }
});

// Marquer une annonce comme importante (admin seulement, sans demande d'autorisation supplémentaire)
router.put('/:id/important', authenticateToken, async (req, res) => {
  try {
    const { isImportant } = req.body;
    
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Annonce non trouvée' });
    }
    
    announcement.isImportant = isImportant;
    await announcement.save();
    
    res.json(announcement);
  } catch (err) {
    console.error('Erreur lors de la mise à jour de l\'importance:', err);
    res.status(400).json({ message: err.message });
  }
});

// Rechercher des annonces par titre ou contenu
router.get('/search', async (req, res) => {
  try {
    const { q, isImportant } = req.query;
    const filter = {};
    
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { content: { $regex: q, $options: 'i' } }
      ];
    }
    
    if (isImportant !== undefined) {
      filter.isImportant = isImportant === 'true';
    }
    
    const announcements = await Announcement.find(filter).sort({ date: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;