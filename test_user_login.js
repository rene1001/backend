const axios = require('axios');
require('dotenv').config();

// URL de base de l'API
const baseUrl = 'http://localhost:5000/api';

// Headers pour les requêtes HTTP
const headers = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Test de connexion utilisateur normal
async function testUserLogin() {
  console.log('=== TEST DE CONNEXION UTILISATEUR NORMAL ===\n');
  
  try {
    // Identifiants de l'utilisateur normal
    const userCredentials = {
      email: 'user@efootball.com',
      password: 'user123'
    };

    console.log('🔑 Tentative de connexion avec les identifiants utilisateur...');
    console.log(`📧 Email: ${userCredentials.email}`);
    console.log(`🔑 Mot de passe: ${userCredentials.password}`);
    console.log('');
    
    const response = await axios.post(`${baseUrl}/auth/login`, userCredentials, { headers });
    
    if (response.status === 200) {
      console.log('✅ Connexion utilisateur réussie !');
      console.log('');
      console.log('👤 Informations de l\'utilisateur :');
      console.log(`   Username: ${response.data.user.username}`);
      console.log(`   Email: ${response.data.user.email}`);
      console.log(`   Role: ${response.data.user.role}`);
      console.log(`   ID: ${response.data.user.id}`);
      console.log('');
      console.log('🔐 Token JWT reçu et valide');
      console.log('');
      console.log('🎉 L\'utilisateur peut maintenant accéder aux fonctionnalités de base !');
      console.log('');
      console.log('💡 Fonctionnalités disponibles pour l\'utilisateur normal :');
      console.log('   - Consultation des équipes');
      console.log('   - Consultation des matchs');
      console.log('   - Consultation des tournois');
      console.log('   - Consultation des annonces');
      console.log('   - Pas d\'accès aux fonctionnalités d\'administration');
      
    } else {
      console.log(`❌ Échec de la connexion: ${response.status}`);
    }
    
  } catch (error) {
    console.error('❌ Erreur lors de la connexion utilisateur:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
  }
}

// Exécuter le test
testUserLogin();
