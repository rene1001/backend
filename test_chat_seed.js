/**
 * Script de test pour vérifier que les messages de chat sont correctement récupérés depuis la base de données
 * après l'exécution du script seed.js
 */

const axios = require('axios');
const mongoose = require('mongoose');
const ChatMessage = require('./models/ChatMessage');
require('dotenv').config();

const API_URL = 'http://localhost:5000/api';

// Fonction pour tester la récupération des messages de chat depuis l'API
async function testGetChatMessages() {
  try {
    console.log('\n=== Test de récupération des messages de chat ===');
    const response = await axios.get(`${API_URL}/chat`);
    
    if (response.status === 200) {
      const messages = response.data;
      console.log(`✅ ${messages.length} messages récupérés avec succès via l'API`);
      console.log('Aperçu des messages:');
      messages.slice(0, 3).forEach(message => {
        console.log(`- ${message.userName}: ${message.content.substring(0, 50)}${message.content.length > 50 ? '...' : ''}`);
      });
      return messages;
    } else {
      console.error(`❌ Échec de la récupération des messages: ${response.status}`);
      return [];
    }
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des messages:', error.message);
    return [];
  }
}

// Fonction pour vérifier les messages directement dans la base de données
async function checkMessagesInDatabase() {
  try {
    console.log('\n=== Vérification des messages dans la base de données ===');
    const messages = await ChatMessage.find().sort({ timestamp: -1 });
    
    if (messages.length > 0) {
      console.log(`✅ ${messages.length} messages trouvés dans la base de données`);
      console.log('Aperçu des messages:');
      messages.slice(0, 3).forEach(message => {
        console.log(`- ${message.userName}: ${message.content.substring(0, 50)}${message.content.length > 50 ? '...' : ''}`);
      });
    } else {
      console.log('❌ Aucun message trouvé dans la base de données');
    }
    
    return messages;
  } catch (error) {
    console.error('❌ Erreur lors de la vérification des messages dans la base de données:', error.message);
    return [];
  }
}

// Fonction pour comparer les résultats de l'API et de la base de données
async function compareResults(apiMessages, dbMessages) {
  console.log('\n=== Comparaison des résultats ===');
  
  if (apiMessages.length === dbMessages.length) {
    console.log(`✅ Le nombre de messages correspond: ${apiMessages.length} messages`);
  } else {
    console.log(`❌ Différence dans le nombre de messages: API (${apiMessages.length}) vs DB (${dbMessages.length})`);
  }
  
  // Vérifier si les messages les plus récents correspondent
  if (apiMessages.length > 0 && dbMessages.length > 0) {
    const latestApiMessage = apiMessages[0];
    const latestDbMessage = dbMessages[0];
    
    if (latestApiMessage.content === latestDbMessage.content && 
        latestApiMessage.userName === latestDbMessage.userName) {
      console.log('✅ Le contenu du message le plus récent correspond');
    } else {
      console.log('❌ Différence dans le contenu du message le plus récent');
      console.log('API:', latestApiMessage.content);
      console.log('DB:', latestDbMessage.content);
    }
  }
}

// Fonction principale
async function main() {
  try {
    // Connexion à MongoDB
    const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/efootball_tournament';
    await mongoose.connect(MONGO_URI);
    console.log('Connecté à MongoDB');
    
    // Exécuter les tests
    const apiMessages = await testGetChatMessages();
    const dbMessages = await checkMessagesInDatabase();
    await compareResults(apiMessages, dbMessages);
    
    console.log('\n=== Tests terminés ===');
  } catch (error) {
    console.error('Erreur lors de l\'exécution des tests:', error);
  } finally {
    // Fermer la connexion à MongoDB
    await mongoose.connection.close();
    console.log('Connexion à MongoDB fermée');
    process.exit(0);
  }
}

// Exécuter la fonction principale
main();