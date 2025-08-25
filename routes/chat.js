const express = require('express');
const router = express.Router();
const ChatMessage = require('../models/ChatMessage');
const { authenticateToken } = require('./auth');

// Récupérer tous les messages de chat
router.get('/', async (req, res) => {
  try {
    const messages = await ChatMessage.find()
      .populate('userId', 'username') // Récupérer le nom d'utilisateur
      .sort({ timestamp: -1 })
      .limit(50);
    
    // Transformer les données pour correspondre au format attendu par le frontend
    const formattedMessages = messages.map(message => ({
      id: message._id,
      userId: message.userId ? (message.userId._id || message.userId) : null,
      userName: message.userId ? (message.userId.username || 'Utilisateur') : 'Utilisateur inconnu',
      content: message.content,
      timestamp: message.timestamp,
    }));
    
    res.json(formattedMessages);
  } catch (err) {
    console.error('Erreur lors de la récupération des messages:', err);
    res.status(500).json({ message: err.message });
  }
});

// Créer un nouveau message de chat
router.post('/', authenticateToken, async (req, res) => {
  // Ajouter l'ID de l'utilisateur au message
  const message = new ChatMessage({
    ...req.body,
    userId: req.user.id // Ajouter l'ID de l'utilisateur à partir du token
  });
  
  try {
    const newMessage = await message.save();
    
    // Formater la réponse pour correspondre au format attendu par le frontend
    const formattedMessage = {
      id: newMessage._id,
      userId: req.user.id,
      userName: req.user.username || 'Utilisateur',
      content: newMessage.content,
      timestamp: newMessage.timestamp
    };
    
    res.status(201).json(formattedMessage);
  } catch (err) {
    console.error('Erreur lors de la création du message:', err);
    res.status(400).json({ message: err.message });
  }
});

// Supprimer un message de chat (l'utilisateur peut supprimer ses propres messages)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const message = await ChatMessage.findById(req.params.id);
    
    if (!message) {
      return res.status(404).json({ message: 'Message non trouvé' });
    }
    
    // L'utilisateur ne peut supprimer que ses propres messages
    if (message.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Vous ne pouvez supprimer que vos propres messages' });
    }
    
    await ChatMessage.findByIdAndDelete(req.params.id);
    res.json({ message: 'Message supprimé avec succès' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Modifier un message de chat (l'utilisateur peut modifier ses propres messages)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: 'Le contenu du message est requis' });
    }
    
    const message = await ChatMessage.findById(req.params.id);
    
    if (!message) {
      return res.status(404).json({ message: 'Message non trouvé' });
    }
    
    // L'utilisateur ne peut modifier que ses propres messages
    if (message.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Vous ne pouvez modifier que vos propres messages' });
    }
    
    // Empêcher la modification des messages anciens (plus de 5 minutes)
    const messageAge = Date.now() - message.timestamp.getTime();
    if (messageAge > 5 * 60 * 1000) {
      return res.status(400).json({ message: 'Vous ne pouvez plus modifier ce message' });
    }
    
    message.content = content;
    message.edited = true;
    message.editedAt = new Date();
    
    await message.save();
    res.json(message);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Récupérer les messages d'un utilisateur spécifique
router.get('/user/:userId', async (req, res) => {
  try {
    const messages = await ChatMessage.find({ userId: req.params.userId })
      .populate('userId', 'username')
      .sort({ timestamp: -1 })
      .limit(20);
    
    // Transformer les données pour correspondre au format attendu par le frontend
    const formattedMessages = messages.map(message => ({
      id: message._id,
      userId: message.userId._id || message.userId,
      userName: message.userId.username || 'Utilisateur',
      content: message.content,
      timestamp: message.timestamp,
    }));
    
    res.json(formattedMessages);
  } catch (err) {
    console.error('Erreur lors de la récupération des messages par utilisateur:', err);
    res.status(500).json({ message: err.message });
  }
});

// Rechercher des messages par contenu
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ message: 'Le paramètre de recherche "q" est requis' });
    }
    
    const messages = await ChatMessage.find({
      content: { $regex: q, $options: 'i' }
    })
      .populate('userId', 'username')
      .sort({ timestamp: -1 })
      .limit(50);
    
    // Transformer les données pour correspondre au format attendu par le frontend
    const formattedMessages = messages.map(message => ({
      id: message._id,
      userId: message.userId._id || message.userId,
      userName: message.userId.username || 'Utilisateur',
      content: message.content,
      timestamp: message.timestamp,
    }));
    
    res.json(formattedMessages);
  } catch (err) {
    console.error('Erreur lors de la recherche de messages:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;