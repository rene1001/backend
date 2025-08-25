const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticateToken } = require('./auth');

// Middleware pour vérifier si l'utilisateur est un administrateur
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Accès refusé. Droits d\'administrateur requis.' });
  }
};

// Récupérer tous les utilisateurs (admin seulement)
router.get('/', authenticateToken, isAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Récupérer un utilisateur par ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    // L'utilisateur peut voir son propre profil ou un admin peut voir n'importe quel profil
    if (req.user.id !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé.' });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mettre à jour un utilisateur
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    // L'utilisateur peut modifier son propre profil ou un admin peut modifier n'importe quel profil
    if (req.user.id !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé.' });
    }

    const { username, email } = req.body;
    
    // Vérifier si le nom d'utilisateur ou l'email existe déjà
    if (username) {
      const existingUsername = await User.findOne({ username, _id: { $ne: req.params.id } });
      if (existingUsername) {
        return res.status(400).json({ message: 'Ce nom d\'utilisateur est déjà pris.' });
      }
    }
    
    if (email) {
      const existingEmail = await User.findOne({ email, _id: { $ne: req.params.id } });
      if (existingEmail) {
        return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { username, email },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Changer le mot de passe
router.put('/:id/password', authenticateToken, async (req, res) => {
  try {
    // L'utilisateur peut changer son propre mot de passe ou un admin peut changer n'importe quel mot de passe
    if (req.user.id !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé.' });
    }

    const { currentPassword, newPassword } = req.body;
    
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Le nouveau mot de passe doit contenir au moins 6 caractères.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    // Vérifier l'ancien mot de passe (sauf pour les admins)
    if (req.user.role !== 'admin') {
      const validPassword = await user.comparePassword(currentPassword);
      if (!validPassword) {
        return res.status(400).json({ message: 'Mot de passe actuel incorrect.' });
      }
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Mot de passe mis à jour avec succès.' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Changer le rôle d'un utilisateur (admin seulement)
router.put('/:id/role', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Rôle invalide. Doit être "user" ou "admin".' });
    }

    // Empêcher un admin de se retirer ses propres droits
    if (req.user.id === req.params.id && role === 'user') {
      return res.status(400).json({ message: 'Vous ne pouvez pas retirer vos propres droits d\'administrateur.' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Supprimer un utilisateur (admin seulement)
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    // Empêcher un admin de se supprimer lui-même
    if (req.user.id === req.params.id) {
      return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte.' });
    }

    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }

    res.json({ message: 'Utilisateur supprimé avec succès.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
