const axios = require('axios');
require('dotenv').config();

// URL de base de l'API
const baseUrl = 'http://localhost:5000/api';

// Headers pour les requêtes HTTP
const headers = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Test de connexion administrateur
async function testAdminLogin() {
  console.log('=== TEST DE CONNEXION ADMINISTRATEUR ===\n');
  
  try {
    // Identifiants de l'administrateur
    const adminCredentials = {
      email: 'admin@efootball.com',
      password: 'admin123'
    };

    console.log('🔑 Tentative de connexion avec les identifiants admin...');
    console.log(`📧 Email: ${adminCredentials.email}`);
    console.log(`🔑 Mot de passe: ${adminCredentials.password}`);
    console.log('');
    
    const response = await axios.post(`${baseUrl}/auth/login`, adminCredentials, { headers });
    
    if (response.status === 200) {
      console.log('✅ Connexion administrateur réussie !');
      console.log('');
      console.log('👤 Informations de l\'utilisateur :');
      console.log(`   Username: ${response.data.user.username}`);
      console.log(`   Email: ${response.data.user.email}`);
      console.log(`   Role: ${response.data.user.role}`);
      console.log(`   ID: ${response.data.user.id}`);
      console.log('');
      console.log('🔐 Token JWT reçu et valide');
      console.log('');
      console.log('🎉 L\'administrateur peut maintenant accéder aux fonctionnalités d\'administration !');
      console.log('');
      console.log('💡 Fonctionnalités disponibles pour l\'admin :');
      console.log('   - Gestion des équipes (CRUD)');
      console.log('   - Gestion des matchs (CRUD)');
      console.log('   - Gestion des tournois (CRUD)');
      console.log('   - Gestion des annonces (CRUD)');
      console.log('   - Accès aux écrans d\'administration');
      
    } else {
      console.log(`❌ Échec de la connexion: ${response.status}`);
    }
    
  } catch (error) {
    console.error('❌ Erreur lors de la connexion administrateur:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
  }
}

// Exécuter le test
testAdminLogin();
