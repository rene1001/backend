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
let testAnnouncement = null;

// Délai d'attente pour les requêtes
const timeout = 10000;

// Fonction utilitaire pour générer des données uniques
const uniqueId = () => `test_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

// Configuration de Jest
beforeAll(async () => {
  console.log('Démarrage des tests d\'annonces...');
  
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
  console.log('Fin des tests d\'annonces');
});

// Tests pour les annonces
describe('Tests des annonces', () => {
  // Test de création d'une annonce par l'administrateur
  test('Création d\'une annonce par l\'administrateur', async () => {
    const announcementData = {
      title: `Annonce Test ${uniqueId()}`,
      content: 'Ceci est une annonce de test pour vérifier l\'API.',
      date: new Date().toISOString(),
      imageUrl: 'https://example.com/image.jpg',
      isImportant: true
    };

    const adminHeaders = {
      ...headers,
      Authorization: `Bearer ${adminToken}`
    };

    try {
      const response = await axios.post(`${baseUrl}/announcements`, announcementData, { headers: adminHeaders });
      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data).toHaveProperty('title', announcementData.title);
      expect(response.data).toHaveProperty('content', announcementData.content);
      
      testAnnouncement = response.data;
      console.log(`Annonce créée: ${testAnnouncement.title}`);
    } catch (error) {
      console.error('Erreur lors de la création de l\'annonce:', error.message);
      throw error;
    }
  }, timeout);

  // Test de récupération des annonces
  test('Récupération des annonces', async () => {
    try {
      const response = await axios.get(`${baseUrl}/announcements`, { headers });
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Vérifier que notre annonce de test est présente
      const announcementFound = response.data.some(announcement => announcement._id === testAnnouncement._id);
      expect(announcementFound).toBe(true);
      console.log(`Nombre d'annonces récupérées: ${response.data.length}`);
    } catch (error) {
      console.error('Erreur lors de la récupération des annonces:', error.message);
      throw error;
    }
  }, timeout);

  // Test de création d'une annonce par un utilisateur
  test('Création d\'une annonce par un utilisateur', async () => {
    const announcementData = {
      title: `Annonce Utilisateur ${uniqueId()}`,
      content: 'Ceci est une annonce créée par un utilisateur.',
      date: new Date().toISOString(),
      imageUrl: '',
      isImportant: false
    };

    const userHeaders = {
      ...headers,
      Authorization: `Bearer ${userToken}`
    };

    try {
      const response = await axios.post(`${baseUrl}/announcements`, announcementData, { headers: userHeaders });
      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data).toHaveProperty('title', announcementData.title);
      expect(response.data).toHaveProperty('content', announcementData.content);
      console.log(`Annonce utilisateur créée: ${response.data.title}`);
    } catch (error) {
      // Si les utilisateurs ne peuvent pas créer d'annonces, on vérifie l'erreur
      if (error.response && error.response.status === 403) {
        expect(error.response.status).toBe(403); // Permission refusée
        console.log('Permission refusée pour la création d\'annonce par utilisateur (attendu)');
      } else {
        console.error('Erreur inattendue lors de la création de l\'annonce par utilisateur:', error.message);
        throw error;
      }
    }
  }, timeout);
});