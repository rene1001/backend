const axios = require('axios');
require('dotenv').config();

// URL de base de l'API
const baseUrl = 'http://localhost:5000/api';

// Headers pour les requêtes HTTP
const headers = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Fonction pour tester l'inscription d'un utilisateur
async function testRegister() {
  try {
    // Générer un nom d'utilisateur et un email uniques avec un timestamp
    const timestamp = new Date().getTime();
    const userData = {
      username: `testuser_${timestamp}`,
      email: `testuser_${timestamp}@example.com`,
      password: 'password123'
    };

    console.log('Tentative d\'inscription d\'un utilisateur de test...');
    const response = await axios.post(`${baseUrl}/auth/register`, userData, { headers });
    
    if (response.status === 201) {
      console.log('✅ Utilisateur créé avec succès:');
      console.log(`Username: ${response.data.user.username}`);
      console.log(`Email: ${response.data.user.email}`);
      console.log(`Role: ${response.data.user.role}`);
      console.log('Token JWT reçu');
      
      // Stocker le token pour les tests suivants
      headers.Authorization = `Bearer ${response.data.token}`;
      return response.data;
    } else {
      console.error(`❌ Erreur lors de l'inscription: ${response.status}`);
      return null;
    }
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log('⚠️ Utilisateur existe déjà, tentative de connexion...');
      return await testLogin(userData.email);
    } else {
      console.error('❌ Erreur lors de l\'inscription:', error.message);
      if (error.response) {
        console.error('Détails de l\'erreur:', error.response.data);
      }
      return null;
    }
  }
}

// Fonction pour tester la connexion d'un utilisateur
async function testLogin(email = 'testuser@example.com') {
  try {
    const loginData = {
      email: email,
      password: 'password123'
    };

    console.log('Tentative de connexion d\'un utilisateur de test...');
    const response = await axios.post(`${baseUrl}/auth/login`, loginData, { headers });
    
    if (response.status === 200) {
      console.log('✅ Connexion réussie:');
      console.log(`Username: ${response.data.user.username}`);
      console.log(`Email: ${response.data.user.email}`);
      console.log(`Role: ${response.data.user.role}`);
      console.log('Token JWT reçu');
      
      // Stocker le token pour les tests suivants
      headers.Authorization = `Bearer ${response.data.token}`;
      return response.data;
    } else {
      console.error(`❌ Erreur lors de la connexion: ${response.status}`);
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur lors de la connexion:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return null;
  }
}

// Fonction pour tester la vérification de l'utilisateur actuel
async function testGetCurrentUser() {
  try {
    console.log('Vérification de l\'utilisateur actuel...');
    const response = await axios.get(`${baseUrl}/auth/me`, { headers });
    
    if (response.status === 200) {
      console.log('✅ Utilisateur vérifié avec succès:');
      console.log(JSON.stringify(response.data, null, 2));
      return response.data;
    } else {
      console.error(`❌ Erreur lors de la vérification: ${response.status}`);
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur lors de la vérification de l\'utilisateur:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return null;
  }
}

// Exécuter les tests
async function runTests() {
  console.log('=== TESTS DES ROUTES D\'AUTHENTIFICATION ===');
  
  // Test d'inscription avec un nouvel utilisateur
  console.log('\n1. Test d\'inscription avec un nouvel utilisateur:');
  const authData = await testRegister();
  
  if (authData) {
    // Test de vérification de l'utilisateur
    console.log('\n2. Test de vérification de l\'utilisateur:');
    await testGetCurrentUser();
    
    // Vérifier le rôle de l'utilisateur
    console.log('\n3. Vérification du rôle de l\'utilisateur:');
    console.log(`Le rôle de l'utilisateur est: ${authData.user.role}`);
    console.log(`L'utilisateur est ${authData.user.role === 'admin' ? 'un administrateur' : 'un utilisateur standard'}`);
  }
  
  console.log('\n=== TESTS TERMINÉS ===');
}

runTests();