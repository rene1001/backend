const axios = require('axios');
require('dotenv').config();

// URL de base de l'API
const baseUrl = 'http://localhost:5000/api';

// Headers pour les requêtes HTTP
const headers = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Fonction pour tester l'envoi d'un message de chat
async function testSendChatMessage() {
  try {
    console.log('Envoi d\'un message de chat...');
    
    // Créer un message de test
    const chatMessage = {
      userId: 'user123',
      userName: 'TestUser',
      content: 'Ceci est un message de test envoyé à ' + new Date().toLocaleTimeString(),
    };
    
    const response = await axios.post(`${baseUrl}/chat`, chatMessage, { headers });
    
    if (response.status === 201) {
      console.log('✅ Message de chat envoyé avec succès:');
      console.log(JSON.stringify(response.data, null, 2));
      return response.data;
    } else {
      console.error(`❌ Erreur lors de l'envoi du message de chat: ${response.status}`);
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi du message de chat:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return null;
  }
}

// Fonction pour tester la récupération des messages de chat
async function testGetChatMessages() {
  try {
    console.log('Récupération des messages de chat...');
    const response = await axios.get(`${baseUrl}/chat`, { headers });
    
    if (response.status === 200) {
      const messages = response.data;
      console.log(`✅ ${messages.length} messages de chat récupérés avec succès`);
      
      if (messages.length === 0) {
        console.log('⚠️ Aucun message de chat trouvé dans la base de données');
      } else {
        console.log('Messages récents:');
        messages.slice(0, 3).forEach(msg => {
          console.log(`- ${msg.userName}: ${msg.content} (${new Date(msg.timestamp).toLocaleString()})`);
        });
      }
      
      return messages;
    } else {
      console.error(`❌ Erreur lors de la récupération des messages de chat: ${response.status}`);
      return [];
    }
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des messages de chat:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return [];
  }
}

// Fonction principale pour exécuter les tests de chat
async function runChatTests() {
  console.log('=== Tests de l\'API de chat ===');
  
  // Récupérer les messages existants
  console.log('\n1. Récupération des messages existants:');
  await testGetChatMessages();
  
  // Envoyer un nouveau message
  console.log('\n2. Envoi d\'un nouveau message:');
  const newMessage = await testSendChatMessage();
  
  if (newMessage) {
    // Vérifier que le message a bien été ajouté
    console.log('\n3. Vérification que le message a été ajouté:');
    await testGetChatMessages();
  }
  
  console.log('\n=== Tests de l\'API de chat terminés ===');
}

// Exécuter les tests
runChatTests().catch(error => {
  console.error('Erreur lors de l\'exécution des tests:', error);
});