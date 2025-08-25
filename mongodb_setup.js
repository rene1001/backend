/**
 * Configuration MongoDB pour l'application eFootball Tournament
 * 
 * Ce fichier contient les informations nécessaires pour configurer MongoDB
 * et créer les collections requises pour l'application.
 */

// Nom de la base de données
const DATABASE_NAME = 'efootball_tournament';

// Collections à créer
const COLLECTIONS = [
  {
    name: 'teams',
    schema: {
      name: { type: 'String', required: true },
      country: { type: 'String', required: true },
      wins: { type: 'Number', default: 0 },
      losses: { type: 'Number', default: 0 },
      logo: { type: 'String', default: '' },
      players: [
        {
          name: { type: 'String' },
          position: { type: 'String' },
          rating: { type: 'Number' }
        }
      ],
      createdAt: { type: 'Date', default: 'Date.now' }
    }
  },
  {
    name: 'matches',
    schema: {
      team1: { type: 'ObjectId', ref: 'Team', required: true },
      team2: { type: 'ObjectId', ref: 'Team', required: true },
      score1: { type: 'Number', default: 0 },
      score2: { type: 'Number', default: 0 },
      date: { type: 'Date', required: true },
      phase: { type: 'String', required: true },
      isCompleted: { type: 'Boolean', default: false },
      streamUrl: { type: 'String', default: '' },
      highlights: { type: 'String', default: '' },
      createdAt: { type: 'Date', default: 'Date.now' }
    }
  },
  {
    name: 'announcements',
    schema: {
      title: { type: 'String', required: true },
      content: { type: 'String', required: true },
      date: { type: 'Date', default: 'Date.now' },
      imageUrl: { type: 'String', default: '' },
      isImportant: { type: 'Boolean', default: false },
      createdAt: { type: 'Date', default: 'Date.now' }
    }
  },
  {
    name: 'tournaments',
    schema: {
      name: { type: 'String', required: true },
      finaleDate: { type: 'Date', required: true },
      nextPhaseDate: { type: 'Date' },
      nextPhaseName: { type: 'String' },
      teamsRegistered: { type: 'Number', default: 0 },
      totalTeams: { type: 'Number', required: true },
      streamUrl: { type: 'String', default: '' },
      status: { type: 'String', default: 'upcoming' },
      rules: { type: 'String' },
      prizes: [
        {
          rank: { type: 'Number' },
          description: { type: 'String' },
          value: { type: 'Number' }
        }
      ],
      createdAt: { type: 'Date', default: 'Date.now' }
    }
  }
];

/**
 * Instructions pour configurer MongoDB:
 * 
 * 1. Installer MongoDB 4.2 ou supérieur (requis pour Mongoose 8.0.0)
 *    - Télécharger depuis: https://www.mongodb.com/try/download/community
 *    - Ou utiliser MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas
 * 
 * 2. Créer la base de données:
 *    - Ouvrir MongoDB Compass ou MongoDB Shell
 *    - Créer une nouvelle base de données nommée 'efootball_tournament'
 * 
 * 3. Créer les collections:
 *    - Dans la base de données 'efootball_tournament', créer les collections:
 *      - teams
 *      - matches
 *      - announcements
 *      - tournaments
 * 
 * 4. Mettre à jour le fichier .env si nécessaire:
 *    - Si vous utilisez MongoDB localement: MONGODB_URI=mongodb://localhost:27017/efootball_tournament
 *    - Si vous utilisez MongoDB Atlas: MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/efootball_tournament
 * 
 * 5. Exécuter le script de seeding pour remplir la base de données:
 *    - npm run seed (si configuré dans package.json)
 *    - ou: node seed.js
 */

module.exports = {
  DATABASE_NAME,
  COLLECTIONS
};