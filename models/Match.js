const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  team1: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  team2: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  score1: {
    type: Number,
    default: null,
    min: 0
  },
  score2: {
    type: Number,
    default: null,
    min: 0
  },
  date: {
    type: Date,
    required: true
  },
  phase: {
    type: String,
    required: true,
    enum: ['Qualifications', '16e de finale', '8e de finale', 'Quarts de finale', 'Demi-finale', 'Finale']
  },
  status: {
    type: String,
    enum: ['scheduled', 'live', 'finished', 'cancelled', 'postponed'],
    default: 'scheduled'
  },
  tournament: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tournament'
  },
  streamUrl: {
    type: String,
    default: ''
  },
  highlights: {
    type: String,
    default: ''
  },
  startedAt: {
    type: Date
  },
  finishedAt: {
    type: Date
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
matchSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Index pour améliorer les performances
matchSchema.index({ date: 1 });
matchSchema.index({ status: 1 });
matchSchema.index({ phase: 1 });
matchSchema.index({ tournament: 1 });

module.exports = mongoose.model('Match', matchSchema);