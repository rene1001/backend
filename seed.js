const mongoose = require('mongoose');
require('dotenv').config();

// Import des modèles
const Team = require('./models/Team');
const Match = require('./models/Match');
const Announcement = require('./models/Announcement');
const Tournament = require('./models/Tournament');
const ChatMessage = require('./models/ChatMessage');
const User = require('./models/User');

console.log('=== Script de seeding pour eFootball Tournament ===');
console.log('Ce script va remplir la base de données avec des données initiales');
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/efootball_tournament';
console.log('URI de connexion:', mongoUri);
console.log('Version de Mongoose:', mongoose.version);
console.log('---------------------------------------------------');

// Options de connexion pour améliorer la compatibilité
const mongooseOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // Timeout après 5 secondes
  family: 4 // Forcer IPv4
};

// Connexion à MongoDB
mongoose.connect(mongoUri, mongooseOptions)
  .then(() => console.log('\n✅ Connexion à MongoDB établie pour le seeding'))
  .catch(err => {
    console.error('\n❌ Erreur de connexion à MongoDB:', err.message);
    
    if (err.name === 'MongooseServerSelectionError') {
      console.log('\nCauses possibles et solutions:');
      
      if (err.message.includes('wire version')) {
        console.log('1. Incompatibilité de version:');
        console.log('   - Mongoose 8.0.0 nécessite MongoDB 4.2 ou supérieur');
        console.log('   - Exécutez downgrade_mongoose.bat pour installer une version compatible');
      }
      
      if (err.message.includes('connect ECONNREFUSED')) {
        console.log('2. Serveur MongoDB non démarré:');
        console.log('   - Vérifiez que le service MongoDB est en cours d\'exécution');
        console.log('   - Sur Windows: net start MongoDB');
      }
      
      console.log('\nPour plus d\'informations, consultez README_MONGODB.md');
    }
    
    process.exit(1);
  });

// Fonction pour vider la base de données
async function clearDatabase() {
  await Team.deleteMany({});
  await Match.deleteMany({});
  await Announcement.deleteMany({});
  await Tournament.deleteMany({});
  await ChatMessage.deleteMany({});
  await User.deleteMany({});
  console.log('Base de données vidée avec succès');
}

// Fonction pour créer des équipes
async function createTeams(adminUser) {
  const teams = [];
  
  for (let i = 1; i <= 32; i++) {
    const team = new Team({
      name: `Équipe ${i}`,
      country: `Pays ${i % 10 + 1}`,
      wins: i % 5,
      losses: i % 3,
      logo: '',
      createdBy: adminUser._id,
      players: [
        { name: `Joueur ${i}A`, position: 'Attaquant', rating: 80 + (i % 10) },
        { name: `Joueur ${i}B`, position: 'Milieu', rating: 75 + (i % 15) },
        { name: `Joueur ${i}C`, position: 'Défenseur', rating: 70 + (i % 20) },
        { name: `Joueur ${i}D`, position: 'Gardien', rating: 65 + (i % 25) },
      ]
    });
    
    const savedTeam = await team.save();
    teams.push(savedTeam);
  }
  
  console.log(`${teams.length} équipes créées avec succès`);
  return teams;
}

// Fonction pour créer des matchs
async function createMatches(teams) {
  const phases = [
    'Qualifications', '16e de finale', '8e de finale', 'Quarts de finale', 'Demi-finale', 'Finale'
  ];
  
  const matches = [];
  let matchDate = new Date();
  matchDate.setDate(matchDate.getDate() - 10); // Commencer 10 jours avant aujourd'hui
  
  for (let i = 0; i < 20; i++) {
    const isCompleted = i < 15;
    const phase = phases[i % phases.length];
    const team1 = teams[i % teams.length];
    const team2 = teams[(i + 5) % teams.length];
    
    const match = new Match({
      team1: team1._id,
      team2: team2._id,
      score1: isCompleted ? (i % 5) : null,
      score2: isCompleted ? ((i + 2) % 4) : null,
      date: new Date(matchDate.getTime() + (i * 2 * 24 * 60 * 60 * 1000)), // Ajouter i*2 jours
      phase: phase,
      isCompleted: isCompleted,
      streamUrl: 'https://www.twitch.tv/efootballtournament',
    });
    
    const savedMatch = await match.save();
    matches.push(savedMatch);
  }
  
  console.log(`${matches.length} matchs créés avec succès`);
  return matches;
}

// Fonction pour créer des annonces
async function createAnnouncements() {
  const announcements = [
    {
      title: 'Les qualifications débutent le 1er avril !',
      content: 'Préparez-vous pour la phase de qualifications qui débute le 1er avril. Les matches seront diffusés en direct sur notre chaîne Twitch.',
      date: new Date(Date.now() - (7 * 24 * 60 * 60 * 1000)), // 7 jours avant
      imageUrl: '',
      isImportant: false
    },
    {
      title: 'Nouveau système de classement',
      content: 'Nous avons mis à jour notre système de classement pour mieux refléter les performances des équipes. Consultez les détails dans l\'onglet Calendrier.',
      date: new Date(Date.now() - (3 * 24 * 60 * 60 * 1000)), // 3 jours avant
      imageUrl: '',
      isImportant: false
    },
    {
      title: 'Inscriptions ouvertes pour le tournoi',
      content: 'Les inscriptions sont maintenant ouvertes pour le tournoi eFootball 2025. Inscrivez votre équipe dès aujourd\'hui pour participer à la compétition.',
      date: new Date(Date.now() - (1 * 24 * 60 * 60 * 1000)), // 1 jour avant
      imageUrl: '',
      isImportant: true
    }
  ];
  
  const savedAnnouncements = [];
  for (const announcement of announcements) {
    const newAnnouncement = new Announcement(announcement);
    const savedAnnouncement = await newAnnouncement.save();
    savedAnnouncements.push(savedAnnouncement);
  }
  
  console.log(`${savedAnnouncements.length} annonces créées avec succès`);
  return savedAnnouncements;
}

// Fonction pour créer un tournoi
async function createTournament() {
  const tournament = new Tournament({
    name: 'eFootball Tournament 2025',
    finaleDate: new Date(2025, 5, 14), // 14 juin 2025
    nextPhaseDate: new Date(2025, 3, 20), // 20 avril 2025
    nextPhaseName: 'Qualifications',
    teamsRegistered: 24,
    totalTeams: 32,
    streamUrl: 'https://www.twitch.tv/efootballtournament',
    status: 'Inscriptions',
    rules: 'Règles du tournoi : chaque équipe joue deux matchs par phase, les points sont attribués selon le système 3-1-0 (victoire-nul-défaite).',
    prizes: [
      { rank: 1, description: 'Trophée + Prix en espèces', value: '100 000 €' },
      { rank: 2, description: 'Médaille + Prix en espèces', value: '50 000 €' },
      { rank: 3, description: 'Médaille + Prix en espèces', value: '25 000 €' }
    ]
  });
  
  const savedTournament = await tournament.save();
  console.log('Tournoi créé avec succès');
  return savedTournament;
}

// Fonction pour créer des utilisateurs
async function createUsers() {
  const users = [
    {
      username: 'Admin',
      email: 'admin@efootball.com',
      password: 'admin123',
      role: 'admin'
    },
    {
      username: 'FootballFan92',
      email: 'fan92@example.com',
      password: 'password123',
      role: 'user'
    },
    {
      username: 'ProGamer',
      email: 'progamer@example.com',
      password: 'password123',
      role: 'user'
    },
    {
      username: 'eFootballMaster',
      email: 'master@example.com',
      password: 'password123',
      role: 'user'
    }
  ];
  
  const savedUsers = [];
  for (const userData of users) {
    const user = new User(userData);
    const savedUser = await user.save();
    savedUsers.push(savedUser);
  }
  
  console.log(`${savedUsers.length} utilisateurs créés avec succès`);
  return savedUsers;
}

// Fonction pour créer des messages de chat
async function createChatMessages(users) {
  // Trouver les utilisateurs par leur nom d'utilisateur
  const adminUser = users.find(user => user.username === 'Admin');
  const footballFan = users.find(user => user.username === 'FootballFan92');
  const proGamer = users.find(user => user.username === 'ProGamer');
  const eFootballMaster = users.find(user => user.username === 'eFootballMaster');
  
  const messages = [
    {
      userId: adminUser._id,
      content: 'Bienvenue dans la section communauté ! Posez vos questions ici.',
      timestamp: new Date(Date.now() - (2 * 60 * 60 * 1000)) // 2 heures avant
    },
    {
      userId: footballFan._id,
      content: 'Comment puis-je savoir quand commence mon match ?',
      timestamp: new Date(Date.now() - (1 * 60 * 60 * 1000) - (45 * 60 * 1000)) // 1h45 avant
    },
    {
      userId: adminUser._id,
      content: 'Les horaires des matches seront disponibles dans l\'onglet Calendrier 24 heures avant le début de chaque phase.',
      timestamp: new Date(Date.now() - (1 * 60 * 60 * 1000) - (30 * 60 * 1000)) // 1h30 avant
    },
    {
      userId: proGamer._id,
      content: 'Y a-t-il un Discord pour le tournoi ?',
      timestamp: new Date(Date.now() - (45 * 60 * 1000)) // 45 minutes avant
    },
    {
      userId: eFootballMaster._id,
      content: 'Quelles sont les règles concernant les contrôleurs autorisés ?',
      timestamp: new Date(Date.now() - (30 * 60 * 1000)) // 30 minutes avant
    },
    {
      userId: adminUser._id,
      content: 'Tous les contrôleurs officiels sont autorisés. Les macros et dispositifs tiers sont interdits.',
      timestamp: new Date(Date.now() - (25 * 60 * 1000)) // 25 minutes avant
    }
  ];
  
  const savedMessages = [];
  for (const message of messages) {
    const newMessage = new ChatMessage(message);
    const savedMessage = await newMessage.save();
    savedMessages.push(savedMessage);
  }
  
  console.log(`${savedMessages.length} messages de chat créés avec succès`);
  return savedMessages;
}

// Fonction principale pour exécuter le seeding
async function seedDatabase() {
  try {
    await clearDatabase();
    const users = await createUsers();
    const adminUser = users.find(user => user.username === 'Admin');
    const teams = await createTeams(adminUser);
    await createMatches(teams);
    await createAnnouncements();
    await createTournament();
    await createChatMessages(users);
    
    console.log('Seeding terminé avec succès');
    process.exit(0);
  } catch (error) {
    console.error('Erreur lors du seeding:', error);
    process.exit(1);
  }
}

// Exécuter le seeding
seedDatabase();