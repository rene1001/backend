const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  edited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
});

// Index pour améliorer les performances
chatMessageSchema.index({ userId: 1 });
chatMessageSchema.index({ timestamp: -1 });

// Méthode pour marquer comme supprimé
chatMessageSchema.methods.softDelete = function() {
  this.isDeleted = true;
  return this.save();
};

// Méthode pour restaurer un message supprimé
chatMessageSchema.methods.restore = function() {
  this.isDeleted = false;
  return this.save();
};

module.exports = mongoose.model('ChatMessage', chatMessageSchema);