const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Utiliser la clé JWT depuis .env si disponible, sinon retomber sur la config
const { security } = require('../config/api');
const JWT_SECRET = process.env.JWT_SECRET || security.jwtSecret;

// Middleware pour vérifier le token JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ message: 'Accès refusé. Token manquant.' });
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Token invalide ou expiré.' });
    req.user = user;
    next();
  });
};

// Middleware pour vérifier si l'utilisateur est un administrateur
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Accès refusé. Droits d\'administrateur requis.' });
  }
};

// Exporter les middlewares pour les utiliser dans d'autres routes
module.exports.authenticateToken = authenticateToken;
module.exports.isAdmin = isAdmin;

// Inscription d'un nouvel utilisateur
router.post('/register', async (req, res) => {
  try {
    // Normaliser les entrées
    let { username, email, password } = req.body;
    username = (username || '').trim();
    email = (email || '').toLowerCase().trim();
    password = (password || '').trim();
    
    // Vérifier si l'utilisateur existe déjà
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
    }
    
    const usernameExists = await User.findOne({ username });
    if (usernameExists) {
      return res.status(400).json({ message: 'Ce nom d\'utilisateur est déjà pris.' });
    }
    
    // Créer un nouvel utilisateur
    const user = new User({
      username,
      email,
      password
    });
    
    // Sauvegarder l'utilisateur dans la base de données
    const savedUser = await user.save();
    
    // Générer un token JWT
    const token = jwt.sign(
      { id: savedUser._id, username: savedUser.username, role: savedUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      token,
      user: {
        id: savedUser._id,
        username: savedUser.username,
        email: savedUser.email,
        role: savedUser.role
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Connexion d'un utilisateur
router.post('/login', async (req, res) => {
  try {
    // Normaliser les entrées
    const emailInput = (req.body && req.body.email) ? String(req.body.email) : '';
    const passwordInput = (req.body && req.body.password) ? String(req.body.password) : '';
    const email = emailInput.toLowerCase().trim();
    const password = passwordInput.trim();
    
    // Vérifier si l'utilisateur existe
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Email ou mot de passe incorrect.' });
    }
    
    // Vérifier le mot de passe
    const validPassword = await user.comparePassword(password);
    if (!validPassword) {
      return res.status(400).json({ message: 'Email ou mot de passe incorrect.' });
    }
    
    // Générer un token JWT
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.status(200).json({
      message: 'Connexion réussie',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Vérifier l'authentification de l'utilisateur
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé.' });
    }
    
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = { router, authenticateToken, isAdmin };