const axios = require('axios');
require('dotenv').config();

// URL de base de l'API
const baseUrl = 'http://localhost:5000/api';

// Headers pour les requêtes HTTP
let headers = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Fonction pour tester la connexion d'un administrateur
async function loginAsAdmin() {
  try {
    console.log('Tentative de connexion en tant qu\'administrateur...');
    const loginData = {
      email: 'admin@example.com',
      password: 'admin123'
    };

    const response = await axios.post(`${baseUrl}/auth/login`, loginData, { headers });
    
    if (response.status === 200) {
      console.log('✅ Connexion réussie en tant qu\'administrateur');
      console.log(`Username: ${response.data.user.username}`);
      console.log(`Email: ${response.data.user.email}`);
      console.log(`Role: ${response.data.user.role}`);
      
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

// Fonction pour créer un administrateur si nécessaire
async function createAdminIfNeeded() {
  try {
    console.log('Vérification de l\'existence d\'un compte administrateur...');
    
    // Essayer de se connecter d'abord
    try {
      const loginResult = await loginAsAdmin();
      if (loginResult) {
        return loginResult;
      }
    } catch (error) {
      console.log('Aucun compte administrateur trouvé, création en cours...');
    }
    
    // Si la connexion échoue, créer un nouvel administrateur
    const registerData = {
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin'
    };

    const response = await axios.post(`${baseUrl}/auth/register`, registerData, { headers });
    
    if (response.status === 201) {
      console.log('✅ Compte administrateur créé avec succès');
      console.log(`Username: ${response.data.user.username}`);
      console.log(`Email: ${response.data.user.email}`);
      console.log(`Role: ${response.data.user.role}`);
      
      // Stocker le token pour les tests suivants
      headers.Authorization = `Bearer ${response.data.token}`;
      return response.data;
    } else {
      console.error(`❌ Erreur lors de la création du compte: ${response.status}`);
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur lors de la création du compte:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return null;
  }
}

// Fonction pour tester la création d'une équipe
async function testCreateTeam() {
  try {
    console.log('\n=== Test de création d\'une équipe ===');
    const teamData = {
      name: `Test Team ${Date.now()}`,
      country: 'France',
      logo: 'https://example.com/logo.png',
      players: [
        { name: 'Player 1', position: 'Attaquant', rating: 85 },
        { name: 'Player 2', position: 'Défenseur', rating: 82 }
      ]
    };

    const response = await axios.post(`${baseUrl}/teams`, teamData, { headers });
    
    if (response.status === 201) {
      console.log('✅ Équipe créée avec succès:');
      console.log(`ID: ${response.data._id}`);
      console.log(`Nom: ${response.data.name}`);
      console.log(`Pays: ${response.data.country}`);
      return response.data;
    } else {
      console.error(`❌ Erreur lors de la création de l'équipe: ${response.status}`);
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'équipe:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return null;
  }
}

// Fonction pour tester la création d'un tournoi
async function testCreateTournament() {
  try {
    console.log('\n=== Test de création d\'un tournoi ===');
    const now = new Date();
    const nextPhaseDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // +7 jours
    const finaleDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // +30 jours
    
    const tournamentData = {
      name: `Test Tournament ${Date.now()}`,
      finaleDate: finaleDate.toISOString(),
      nextPhaseDate: nextPhaseDate.toISOString(),
      nextPhaseName: 'Quarts de finale',
      totalTeams: 16,
      streamUrl: 'https://example.com/stream',
      status: 'Inscriptions',
      rules: 'Règles du tournoi de test',
      prizes: [
        { rank: 1, description: 'Premier prix', value: '1000€' },
        { rank: 2, description: 'Second prix', value: '500€' }
      ]
    };

    const response = await axios.post(`${baseUrl}/tournaments`, tournamentData, { headers });
    
    if (response.status === 201) {
      console.log('✅ Tournoi créé avec succès:');
      console.log(`ID: ${response.data._id}`);
      console.log(`Nom: ${response.data.name}`);
      console.log(`Status: ${response.data.status}`);
      return response.data;
    } else {
      console.error(`❌ Erreur lors de la création du tournoi: ${response.status}`);
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur lors de la création du tournoi:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return null;
  }
}

// Fonction pour tester la création d'une annonce
async function testCreateAnnouncement() {
  try {
    console.log('\n=== Test de création d\'une annonce ===');
    const announcementData = {
      title: `Annonce de test ${Date.now()}`,
      content: 'Ceci est une annonce de test créée par le script de test API.',
      imageUrl: 'https://example.com/image.jpg',
      isImportant: true
    };

    const response = await axios.post(`${baseUrl}/announcements`, announcementData, { headers });
    
    if (response.status === 201) {
      console.log('✅ Annonce créée avec succès:');
      console.log(`ID: ${response.data._id}`);
      console.log(`Titre: ${response.data.title}`);
      console.log(`Date: ${new Date(response.data.date).toLocaleString()}`);
      return response.data;
    } else {
      console.error(`❌ Erreur lors de la création de l'annonce: ${response.status}`);
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'annonce:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return null;
  }
}

// Fonction pour tester la création d'un match
async function testCreateMatch(team1Id, team2Id) {
  try {
    console.log('\n=== Test de création d\'un match ===');
    const now = new Date();
    const matchDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000); // +14 jours
    
    const matchData = {
      team1: team1Id,
      team2: team2Id,
      date: matchDate.toISOString(),
      phase: 'Quarts de finale',
      streamUrl: 'https://example.com/match-stream'
    };

    const response = await axios.post(`${baseUrl}/matches`, matchData, { headers });
    
    if (response.status === 201) {
      console.log('✅ Match créé avec succès:');
      console.log(`ID: ${response.data._id}`);
      console.log(`Phase: ${response.data.phase}`);
      console.log(`Date: ${new Date(response.data.date).toLocaleString()}`);
      return response.data;
    } else {
      console.error(`❌ Erreur lors de la création du match: ${response.status}`);
      return null;
    }
  } catch (error) {
    console.error('❌ Erreur lors de la création du match:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return null;
  }
}

// Exécuter les tests
async function runTests() {
  console.log('=== TESTS DES ROUTES ADMINISTRATIVES ===');
  
  // Créer un administrateur ou se connecter
  const authData = await createAdminIfNeeded();
  
  if (authData) {
    // Créer deux équipes pour le test de match
    const team1 = await testCreateTeam();
    const team2 = await testCreateTeam();
    
    // Créer un tournoi
    await testCreateTournament();
    
    // Créer une annonce
    await testCreateAnnouncement();
    
    // Créer un match si les deux équipes ont été créées
    if (team1 && team2) {
      await testCreateMatch(team1._id, team2._id);
    }
  }
  
  console.log('\n=== TESTS TERMINÉS ===');
}

runTests();