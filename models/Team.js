const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  country: {
    type: String,
    required: true,
    trim: true
  },
  wins: {
    type: Number,
    default: 0,
    min: 0
  },
  losses: {
    type: Number,
    default: 0,
    min: 0
  },
  draws: {
    type: Number,
    default: 0,
    min: 0
  },
  goalsFor: {
    type: Number,
    default: 0,
    min: 0
  },
  goalsAgainst: {
    type: Number,
    default: 0,
    min: 0
  },
  logo: {
    type: String,
    default: ''
  },
  players: [{
    name: String,
    position: String,
    rating: Number
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Middleware pour mettre à jour updatedAt
teamSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Méthode virtuelle pour calculer les points
teamSchema.virtual('points').get(function() {
  return (this.wins * 3) + this.draws;
});

// Méthode virtuelle pour calculer la différence de buts
teamSchema.virtual('goalDifference').get(function() {
  return this.goalsFor - this.goalsAgainst;
});

// Méthode virtuelle pour calculer le nombre de matchs joués
teamSchema.virtual('matchesPlayed').get(function() {
  return this.wins + this.losses + this.draws;
});

// Index pour améliorer les performances
teamSchema.index({ name: 1 });
teamSchema.index({ country: 1 });
teamSchema.index({ wins: -1 });
teamSchema.index({ isActive: 1 });

// Configuration pour inclure les propriétés virtuelles dans la sérialisation JSON
teamSchema.set('toJSON', { virtuals: true });
teamSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Team', teamSchema);