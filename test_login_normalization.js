arconst axios = require('axios');
require('dotenv').config();

// URL de base de l'API
const baseUrl = 'http://localhost:5000/api';

// Headers pour les requêtes HTTP
const headers = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Test de normalisation email
async function testEmailNormalization() {
  console.log('=== TEST DE NORMALISATION EMAIL ===\n');
  
  // Créer un utilisateur de test
  const timestamp = new Date().getTime();
  const testEmail = `testuser_${timestamp}@example.com`;
  const testPassword = 'password123';
  
  try {
    // 1. Inscription avec email normal
    console.log('1. Inscription avec email normal...');
    const registerResponse = await axios.post(`${baseUrl}/auth/register`, {
      username: `testuser_${timestamp}`,
      email: testEmail,
      password: testPassword
    }, { headers });
    
    if (registerResponse.status === 201) {
      console.log('✅ Inscription réussie');
    }
    
    // 2. Test login avec email en majuscules
    console.log('\n2. Test login avec email en MAJUSCULES...');
    try {
      const loginResponse1 = await axios.post(`${baseUrl}/auth/login`, {
        email: testEmail.toUpperCase(),
        password: testPassword
      }, { headers });
      
      if (loginResponse1.status === 200) {
        console.log('✅ Login avec email en MAJUSCULES réussi (normalisation OK)');
      }
    } catch (error) {
      console.log('❌ Login avec email en MAJUSCULES échoué:', error.response?.data?.message || error.message);
    }
    
    // 3. Test login avec espaces
    console.log('\n3. Test login avec espaces...');
    try {
      const loginResponse2 = await axios.post(`${baseUrl}/auth/login`, {
        email: ` ${testEmail} `,
        password: ` ${testPassword} `
      }, { headers });
      
      if (loginResponse2.status === 200) {
        console.log('✅ Login avec espaces réussi (trim OK)');
      }
    } catch (error) {
      console.log('❌ Login avec espaces échoué:', error.response?.data?.message || error.message);
    }
    
    // 4. Test login avec email mixte
    console.log('\n4. Test login avec email mixte (Majuscules/minuscules)...');
    try {
      const mixedEmail = testEmail.split('@').map((part, index) => {
        if (index === 0) {
          return part.split('').map((char, i) => i % 2 === 0 ? char.toUpperCase() : char.toLowerCase()).join('');
        }
        return part;
      }).join('@');
      
      const loginResponse3 = await axios.post(`${baseUrl}/auth/login`, {
        email: mixedEmail,
        password: testPassword
      }, { headers });
      
      if (loginResponse3.status === 200) {
        console.log('✅ Login avec email mixte réussi (normalisation OK)');
      }
    } catch (error) {
      console.log('❌ Login avec email mixte échoué:', error.response?.data?.message || error.message);
    }
    
    console.log('\n=== TESTS DE NORMALISATION TERMINÉS ===');
    
  } catch (error) {
    console.error('❌ Erreur lors des tests:', error.message);
    if (error.response) {
      console.error('Détails:', error.response.data);
    }
  }
}

// Exécuter les tests
testEmailNormalization();
