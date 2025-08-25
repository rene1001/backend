const axios = require('axios');
require('dotenv').config();

// URL de base de l'API
const baseUrl = 'http://localhost:5000/api';

// Headers pour les requêtes HTTP
let headers = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Variables pour stocker les données de test
let adminToken = '';
let userToken = '';
let testUserId = null;
let testTournament = null;
let testUserTeam = null;

// Délai d'attente pour les requêtes
const timeout = 10000;

// Fonction utilitaire pour générer des données uniques
const uniqueId = () => `test_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

// Configuration de Jest
beforeAll(async () => {
  console.log('Démarrage des tests de tournois...');
  
  // Créer un utilisateur de test
  const uniqueUser = uniqueId();
  const userData = {
    username: `user_${uniqueUser}`,
    email: `user_${uniqueUser}@example.com`,
    password: 'password123'
  };

  try {
    const response = await axios.post(`${baseUrl}/auth/register`, userData, { headers });
    userToken = response.data.token;
    testUserId = response.data.user._id;
    headers.Authorization = `Bearer ${userToken}`;
    console.log(`Utilisateur de test créé: ${userData.username}`);
    
    // Créer une équipe pour l'utilisateur
    const teamData = {
      name: `Équipe User ${uniqueId()}`,
      country: 'France',
      wins: 0,
      losses: 0,
      logo: 'https://example.com/logo.png',
      players: [
        { name: 'Joueur 1', position: 'Attaquant', rating: 85 },
        { name: 'Joueur 2', position: 'Milieu', rating: 80 },
        { name: 'Joueur 3', position: 'Défenseur', rating: 75 },
        { name: 'Joueur 4', position: 'Gardien', rating: 70 },
      ],
      createdBy: testUserId
    };
    
    const teamResponse = await axios.post(`${baseUrl}/teams`, teamData, { headers });
    testUserTeam = teamResponse.data;
    console.log(`Équipe utilisateur créée: ${testUserTeam.name}`);
  } catch (error) {
    console.error('Erreur lors de la configuration des tests:', error.message);
  }
  
  // Connexion en tant qu'administrateur
  try {
    const loginData = {
      email: 'admin@example.com',
      password: 'admin123'
    };
    
    const response = await axios.post(`${baseUrl}/auth/login`, loginData, { headers });
    adminToken = response.data.token;
    console.log('Connexion admin réussie');
  } catch (error) {
    // Si l'admin n'existe pas, on le crée
    if (error.response && error.response.status === 401) {
      const adminData = {
        username: 'admin',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      };
      
      const registerResponse = await axios.post(`${baseUrl}/auth/register`, adminData, { headers });
      adminToken = registerResponse.data.token;
      console.log('Admin créé et connecté');
    } else {
      console.error('Erreur lors de la connexion admin:', error.message);
    }
  }
});

afterAll(async () => {
  console.log('Fin des tests de tournois');
});

// Tests pour les tournois
describe('Tests des tournois', () => {
  // Test de création d'un tournoi par l'administrateur
  test('Création d\'un tournoi par l\'administrateur', async () => {
    const tournamentData = {
      name: `Tournoi Test ${uniqueId()}`,
      finaleDate: new Date(2025, 5, 14).toISOString(),
      nextPhaseDate: new Date(2025, 3, 20).toISOString(),
      nextPhaseName: 'Qualifications',
      teamsRegistered: 0,
      totalTeams: 16,
      streamUrl: 'https://www.twitch.tv/test',
      status: 'Inscriptions',
      rules: 'Règles du tournoi de test',
      prizes: [
        { rank: 1, description: 'Premier prix', value: '1000 €' },
        { rank: 2, description: 'Deuxième prix', value: '500 €' },
        { rank: 3, description: 'Troisième prix', value: '250 €' }
      ]
    };

    const adminHeaders = {
      ...headers,
      Authorization: `Bearer ${adminToken}`
    };

    try {
      const response = await axios.post(`${baseUrl}/tournaments`, tournamentData, { headers: adminHeaders });
      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data).toHaveProperty('name', tournamentData.name);
      expect(response.data).toHaveProperty('status', tournamentData.status);
      
      testTournament = response.data;
      console.log(`Tournoi créé: ${testTournament.name}`);
    } catch (error) {
      console.error('Erreur lors de la création du tournoi:', error.message);
      throw error;
    }
  }, timeout);

  // Test de récupération des tournois
  test('Récupération des tournois', async () => {
    try {
      const response = await axios.get(`${baseUrl}/tournaments`, { headers });
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Vérifier que notre tournoi de test est présent
      const tournamentFound = response.data.some(tournament => tournament._id === testTournament._id);
      expect(tournamentFound).toBe(true);
      console.log(`Nombre de tournois récupérés: ${response.data.length}`);
    } catch (error) {
      console.error('Erreur lors de la récupération des tournois:', error.message);
      throw error;
    }
  }, timeout);

  // Test d'inscription à un tournoi par un utilisateur
  test('Inscription à un tournoi par un utilisateur', async () => {
    const userHeaders = {
      ...headers,
      Authorization: `Bearer ${userToken}`
    };

    try {
      const response = await axios.post(
        `${baseUrl}/tournaments/${testTournament._id}/register`, 
        { teamId: testUserTeam._id },
        { headers: userHeaders }
      );
      
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('message');
      console.log(`Inscription au tournoi réussie: ${response.data.message}`);
      
      // Vérifier que l'équipe est bien inscrite au tournoi
      const tournamentResponse = await axios.get(`${baseUrl}/tournaments/${testTournament._id}`, { headers });
      expect(tournamentResponse.status).toBe(200);
      
      // Vérifier que le nombre d'équipes inscrites a augmenté
      expect(tournamentResponse.data.teamsRegistered).toBeGreaterThan(0);
      console.log(`Nombre d'équipes inscrites: ${tournamentResponse.data.teamsRegistered}`);
      
      // Vérifier que notre équipe est dans la liste des équipes inscrites
      if (tournamentResponse.data.registeredTeams) {
        const teamFound = tournamentResponse.data.registeredTeams.some(
          team => team._id === testUserTeam._id || team === testUserTeam._id
        );
        expect(teamFound).toBe(true);
        console.log('Équipe trouvée dans la liste des inscrits');
      }
    } catch (error) {
      console.error('Erreur lors de l\'inscription au tournoi:', error.message);
      throw error;
    }
  }, timeout);
});