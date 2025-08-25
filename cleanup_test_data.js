/**
 * Script pour nettoyer les données de test dans la base de données
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Team = require('./models/Team');
const Tournament = require('./models/Tournament');
const Match = require('./models/Match');
const Announcement = require('./models/Announcement');
const ChatMessage = require('./models/ChatMessage');

// Couleurs pour la console
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m'
};

// Fonction pour afficher un message formaté
function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

// Fonction pour se connecter à la base de données
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    log(`${colors.green}Connecté à MongoDB${colors.reset}`);
  } catch (error) {
    log(`${colors.red}Erreur de connexion à MongoDB: ${error.message}${colors.reset}`);
    process.exit(1);
  }
}

// Fonction pour nettoyer les données de test
async function cleanupTestData() {
  log(`\n${colors.bright}${colors.magenta}=== NETTOYAGE DES DONNÉES DE TEST ===${colors.reset}\n`);
  
  try {
    // Supprimer les utilisateurs de test
    const usersResult = await User.deleteMany({
      $or: [
        { username: { $regex: /^user_test_/ } },
        { email: { $regex: /^user_test_.*@example\.com$/ } }
      ]
    });
    log(`${colors.green}✓ ${usersResult.deletedCount} utilisateurs de test supprimés${colors.reset}`);
    
    // Supprimer les équipes de test
    const teamsResult = await Team.deleteMany({
      name: { $regex: /^Équipe (Admin|User) test_/ }
    });
    log(`${colors.green}✓ ${teamsResult.deletedCount} équipes de test supprimées${colors.reset}`);
    
    // Supprimer les tournois de test
    const tournamentsResult = await Tournament.deleteMany({
      name: { $regex: /^Tournoi Test test_/ }
    });
    log(`${colors.green}✓ ${tournamentsResult.deletedCount} tournois de test supprimés${colors.reset}`);
    
    // Supprimer les matchs de test
    const matchesResult = await Match.deleteMany({
      $or: [
        { phase: 'Test' },
        { location: 'Stade virtuel' }
      ]
    });
    log(`${colors.green}✓ ${matchesResult.deletedCount} matchs de test supprimés${colors.reset}`);
    
    // Supprimer les annonces de test
    const announcementsResult = await Announcement.deleteMany({
      title: { $regex: /^Annonce Test test_/ }
    });
    log(`${colors.green}✓ ${announcementsResult.deletedCount} annonces de test supprimées${colors.reset}`);
    
    // Supprimer les messages de chat de test
    const chatMessagesResult = await ChatMessage.deleteMany({
      content: { $regex: /^Message de test test_/ }
    });
    log(`${colors.green}✓ ${chatMessagesResult.deletedCount} messages de chat de test supprimés${colors.reset}`);
    
    log(`\n${colors.green}${colors.bright}✓ Nettoyage des données de test terminé avec succès!${colors.reset}\n`);
  } catch (error) {
    log(`\n${colors.red}Erreur lors du nettoyage des données de test: ${error.message}${colors.reset}\n`);
  } finally {
    // Fermer la connexion à la base de données
    await mongoose.connection.close();
    log(`${colors.blue}Connexion à MongoDB fermée${colors.reset}`);
  }
}

// Exécuter le script
connectDB().then(() => {
  cleanupTestData();
});