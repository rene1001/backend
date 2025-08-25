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
let testTeam1 = null;
let testTeam2 = null;
let testUserTeam = null;
let testMatch = null;

// Délai d'attente pour les requêtes
const timeout = 10000;

// Fonction utilitaire pour générer des données uniques
const uniqueId = () => `test_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

// Configuration de Jest
beforeAll(async () => {
  console.log('Démarrage des tests d\'équipes et de matchs...');
  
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
  } catch (error) {
    console.error('Erreur lors de la création de l\'utilisateur de test:', error.message);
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
  console.log('Fin des tests d\'équipes et de matchs');
});

// Tests pour les équipes
describe('Tests des équipes', () => {
  // Test de création d'une équipe par l'administrateur
  test('Création d\'une équipe par l\'administrateur', async () => {
    const teamData = {
      name: `Équipe Admin ${uniqueId()}`,
      country: 'France',
      wins: 0,
      losses: 0,
      logo: 'https://example.com/logo.png',
      players: [
        { name: 'Joueur 1', position: 'Attaquant', rating: 85 },
        { name: 'Joueur 2', position: 'Milieu', rating: 80 },
        { name: 'Joueur 3', position: 'Défenseur', rating: 75 },
        { name: 'Joueur 4', position: 'Gardien', rating: 70 },
      ]
    };

    const adminHeaders = {
      ...headers,
      Authorization: `Bearer ${adminToken}`
    };

    try {
      const response = await axios.post(`${baseUrl}/teams`, teamData, { headers: adminHeaders });
      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data).toHaveProperty('name', teamData.name);
      expect(response.data).toHaveProperty('country', teamData.country);
      
      testTeam1 = response.data;
      console.log(`Équipe admin créée: ${testTeam1.name}`);
    } catch (error) {
      console.error('Erreur lors de la création de l\'équipe par admin:', error.message);
      throw error;
    }
  }, timeout);

  // Test de création d'une deuxième équipe par l'administrateur
  test('Création d\'une deuxième équipe par l\'administrateur', async () => {
    const teamData = {
      name: `Équipe Admin 2 ${uniqueId()}`,
      country: 'Espagne',
      wins: 0,
      losses: 0,
      logo: 'https://example.com/logo2.png',
      players: [
        { name: 'Joueur A', position: 'Attaquant', rating: 82 },
        { name: 'Joueur B', position: 'Milieu', rating: 79 },
        { name: 'Joueur C', position: 'Défenseur', rating: 77 },
        { name: 'Joueur D', position: 'Gardien', rating: 73 },
      ]
    };

    const adminHeaders = {
      ...headers,
      Authorization: `Bearer ${adminToken}`
    };

    try {
      const response = await axios.post(`${baseUrl}/teams`, teamData, { headers: adminHeaders });
      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data).toHaveProperty('name', teamData.name);
      expect(response.data).toHaveProperty('country', teamData.country);
      
      testTeam2 = response.data;
      console.log(`Deuxième équipe admin créée: ${testTeam2.name}`);
    } catch (error) {
      console.error('Erreur lors de la création de la deuxième équipe:', error.message);
      throw error;
    }
  }, timeout);

  // Test de création d'une équipe par un utilisateur
  test('Création d\'une équipe par un utilisateur', async () => {
    const teamData = {
      name: `Équipe User ${uniqueId()}`,
      country: 'Allemagne',
      wins: 0,
      losses: 0,
      logo: 'https://example.com/logo3.png',
      players: [
        { name: 'Joueur X', position: 'Attaquant', rating: 81 },
        { name: 'Joueur Y', position: 'Milieu', rating: 78 },
        { name: 'Joueur Z', position: 'Défenseur', rating: 76 },
        { name: 'Joueur W', position: 'Gardien', rating: 72 },
      ],
      createdBy: testUserId
    };

    const userHeaders = {
      ...headers,
      Authorization: `Bearer ${userToken}`
    };

    try {
      const response = await axios.post(`${baseUrl}/teams`, teamData, { headers: userHeaders });
      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data).toHaveProperty('name', teamData.name);
      expect(response.data).toHaveProperty('country', teamData.country);
      expect(response.data).toHaveProperty('createdBy', testUserId);
      
      testUserTeam = response.data;
      console.log(`Équipe utilisateur créée: ${testUserTeam.name}`);
    } catch (error) {
      console.error('Erreur lors de la création de l\'équipe par utilisateur:', error.message);
      throw error;
    }
  }, timeout);

  // Test de récupération des équipes
  test('Récupération des équipes', async () => {
    try {
      const response = await axios.get(`${baseUrl}/teams`, { headers });
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Vérifier que nos équipes de test sont présentes
      const team1Found = response.data.some(team => team._id === testTeam1._id);
      const team2Found = response.data.some(team => team._id === testTeam2._id);
      const userTeamFound = response.data.some(team => team._id === testUserTeam._id);
      
      expect(team1Found).toBe(true);
      expect(team2Found).toBe(true);
      expect(userTeamFound).toBe(true);
      console.log(`Nombre d'équipes récupérées: ${response.data.length}`);
    } catch (error) {
      console.error('Erreur lors de la récupération des équipes:', error.message);
      throw error;
    }
  }, timeout);
});

// Tests pour les matchs
describe('Tests des matchs', () => {
  // Test de création d'un match par l'administrateur
  test('Création d\'un match par l\'administrateur', async () => {
    // Vérifier que les équipes de test existent
    if (!testTeam1 || !testTeam2) {
      console.error('Les équipes de test n\'existent pas, impossible de créer un match');
      return;
    }
    
    const matchData = {
      team1: testTeam1._id,
      team2: testTeam2._id,
      date: new Date(2025, 4, 15).toISOString(),
      phase: 'Qualification',
      location: 'Stade virtuel',
      status: 'Programmé'
    };

    const adminHeaders = {
      ...headers,
      Authorization: `Bearer ${adminToken}`
    };

    try {
      const response = await axios.post(`${baseUrl}/matches`, matchData, { headers: adminHeaders });
      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data).toHaveProperty('team1');
      expect(response.data).toHaveProperty('team2');
      expect(response.data).toHaveProperty('status', matchData.status);
      
      testMatch = response.data;
      console.log(`Match créé: ${testMatch._id}`);
    } catch (error) {
      console.error('Erreur lors de la création du match:', error.message);
      throw error;
    }
  }, timeout);

  // Test de récupération des matchs
  test('Récupération des matchs', async () => {
    try {
      const response = await axios.get(`${baseUrl}/matches`, { headers });
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Vérifier que notre match de test est présent
      const matchFound = response.data.some(match => match._id === testMatch._id);
      expect(matchFound).toBe(true);
      console.log(`Nombre de matchs récupérés: ${response.data.length}`);
      
      // Vérifier les détails du match
      const match = response.data.find(match => match._id === testMatch._id);
      if (match) {
        const team1Id = match.team1._id || match.team1;
        const team2Id = match.team2._id || match.team2;
        
        expect(team1Id).toBe(testTeam1._id);
        expect(team2Id).toBe(testTeam2._id);
        expect(match.status).toBe(testMatch.status);
        console.log(`Détails du match vérifiés: ${match.status}`);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des matchs:', error.message);
      throw error;
    }
  }, timeout);
});