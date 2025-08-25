const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  finaleDate: {
    type: Date,
    required: true
  },
  nextPhaseDate: {
    type: Date,
    required: true
  },
  nextPhaseName: {
    type: String,
    required: true
  },
  teamsRegistered: {
    type: Number,
    default: 0
  },
  totalTeams: {
    type: Number,
    required: true
  },
  streamUrl: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Inscriptions', 'En cours', 'Terminé'],
    default: 'Inscriptions'
  },
  rules: {
    type: String,
    default: ''
  },
  prizes: [{
    rank: Number,
    description: String,
    value: String
  }],
  registeredTeams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Tournament', tournamentSchema);