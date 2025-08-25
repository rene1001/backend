const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { authenticateToken } = require('./auth');

// Récupérer toutes les notifications de l'utilisateur connecté
router.get('/', authenticateToken, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Récupérer une notification par ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      userId: req.user.id
    });
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification non trouvée.' });
    }
    
    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Marquer une notification comme lue
router.put('/:id/read', authenticateToken, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { isRead: true },
      { new: true }
    );
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification non trouvée.' });
    }
    
    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Marquer toutes les notifications comme lues
router.put('/read-all', authenticateToken, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.id, isRead: false },
      { isRead: true }
    );
    
    res.json({ message: 'Toutes les notifications ont été marquées comme lues.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Créer une notification (utilisé en interne par d'autres routes)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, message, type, relatedId } = req.body;
    
    if (!title || !message) {
      return res.status(400).json({ 
        message: 'Le titre et le message de la notification sont requis.' 
      });
    }
    
    const notification = new Notification({
      userId: req.user.id,
      title,
      message,
      type: type || 'info',
      relatedId
    });
    
    const newNotification = await notification.save();
    res.status(201).json(newNotification);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Supprimer une notification
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const deletedNotification = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });
    
    if (!deletedNotification) {
      return res.status(404).json({ message: 'Notification non trouvée.' });
    }
    
    res.json({ message: 'Notification supprimée avec succès.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Supprimer toutes les notifications lues
router.delete('/read', authenticateToken, async (req, res) => {
  try {
    const result = await Notification.deleteMany({
      userId: req.user.id,
      isRead: true
    });
    
    res.json({ 
      message: `${result.deletedCount} notification(s) supprimée(s) avec succès.` 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
