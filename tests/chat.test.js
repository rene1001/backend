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
let userToken = '';
let testUserId = null;
let testChatMessage = null;

// Délai d'attente pour les requêtes
const timeout = 10000;

// Fonction utilitaire pour générer des données uniques
const uniqueId = () => `test_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

// Configuration de Jest
beforeAll(async () => {
  console.log('Démarrage des tests de chat...');
  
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
});

afterAll(async () => {
  console.log('Fin des tests de chat');
});

// Tests pour le chat
describe('Tests du chat', () => {
  // Test d'envoi d'un message de chat
  test('Envoi d\'un message de chat', async () => {
    const chatMessageData = {
      content: `Message de test ${uniqueId()}`,
      userId: testUserId
    };

    try {
      const response = await axios.post(`${baseUrl}/chat`, chatMessageData, { headers });
      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('_id');
      expect(response.data).toHaveProperty('content', chatMessageData.content);
      expect(response.data).toHaveProperty('userId');
      
      testChatMessage = response.data;
      console.log(`Message de chat créé: ${testChatMessage.content}`);
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message de chat:', error.message);
      throw error;
    }
  }, timeout);

  // Test de récupération des messages de chat
  test('Récupération des messages de chat', async () => {
    try {
      const response = await axios.get(`${baseUrl}/chat`, { headers });
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Vérifier que notre message de test est présent
      const messageFound = response.data.some(message => 
        message._id === testChatMessage._id || 
        message.content === testChatMessage.content
      );
      expect(messageFound).toBe(true);
      console.log(`Nombre de messages récupérés: ${response.data.length}`);
    } catch (error) {
      console.error('Erreur lors de la récupération des messages de chat:', error.message);
      throw error;
    }
  }, timeout);
});