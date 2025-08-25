const axios = require('axios');
require('dotenv').config();

// URL de base de l'API
const baseUrl = 'http://localhost:5000/api';

// Headers pour les requêtes HTTP
const headers = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Fonction pour tester l'envoi d'une équipe
async function testCreateTeam() {
  try {
    const team = {
      name: 'Équipe Test',
      country: 'Pays Test',
      wins: 0,
      losses: 0,
      logo: '',
      players: [
        { name: 'Joueur Test 1', position: 'Attaquant', rating: 85 },
        { name: 'Joueur Test 2', position: 'Milieu', rating: 80 },
        { name: 'Joueur Test 3', position: 'Défenseur', rating: 75 },
        { name: 'Joueur Test 4', position: 'Gardien', rating: 70 },
      ]
    };

    console.log('Envoi d\'une équipe de test...');
    const response = await axios.post(`${baseUrl}/teams`, team, { headers });
    
    if (response.status === 201) {
      console.log('✅ Équipe créée avec succès:');
      console.log(JSON.stringify(response.data, null, 2));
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

// Fonction pour tester l'envoi d'une annonce
async function testCreateAnnouncement() {
  try {
    const announcement = {
      title: 'Annonce Test',
      content: 'Ceci est une annonce de test pour vérifier l\'API.',
      date: new Date(),
      imageUrl: '',
      isImportant: true
    };

    console.log('Envoi d\'une annonce de test...');
    const response = await axios.post(`${baseUrl}/announcements`, announcement, { headers });
    
    if (response.status === 201) {
      console.log('✅ Annonce créée avec succès:');
      console.log(JSON.stringify(response.data, null, 2));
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

// Fonction pour tester l'envoi d'un tournoi
async function testCreateTournament() {
  try {
    const tournament = {
      name: 'Tournoi Test',
      finaleDate: new Date(2025, 5, 14),
      nextPhaseDate: new Date(2025, 3, 20),
      nextPhaseName: 'Qualifications',
      teamsRegistered: 10,
      totalTeams: 16,
      streamUrl: 'https://www.twitch.tv/test',
      status: 'Inscriptions',
      rules: 'Règles du tournoi de test',
      prizes: [
        { rank: 1, description: 'Premier prix', value: '1000 €' },
        { rank: 2, description: 'Deuxième prix', value: '500 €' },
        { rank: 3, description: 'Troisième prix', value: '250 €' }
      ]
    };

    console.log('Envoi d\'un tournoi de test...');
    const response = await axios.post(`${baseUrl}/tournaments`, tournament, { headers });
    
    if (response.status === 201) {
      console.log('✅ Tournoi créé avec succès:');
      console.log(JSON.stringify(response.data, null, 2));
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

// Fonction pour tester l'envoi d'un match
async function testCreateMatch(team1Id, team2Id) {
  try {
    if (!team1Id || !team2Id) {
      console.error('❌ IDs d\'équipes manquants pour créer un match');
      return null;
    }

    const match = {
      team1: team1Id,
      team2: team2Id,
      date: new Date(2025, 3, 25),
      phase: 'Qualifications',
      isCompleted: false,
      streamUrl: 'https://www.twitch.tv/match_test'
    };

    console.log('Envoi d\'un match de test...');
    const response = await axios.post(`${baseUrl}/matches`, match, { headers });
    
    if (response.status === 201) {
      console.log('✅ Match créé avec succès:');
      console.log(JSON.stringify(response.data, null, 2));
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

// Fonction principale pour exécuter tous les tests d'envoi
async function runSendTests() {
  console.log('=== Tests d\'envoi de données vers l\'API ===');
  
  // Créer deux équipes pour le match
  const team1 = await testCreateTeam();
  
  // Modifier le nom pour la deuxième équipe
  const team2 = await testCreateTeam();
  
  // Créer un match avec les équipes créées
  if (team1 && team2) {
    await testCreateMatch(team1._id, team2._id);
  }
  
  // Créer une annonce
  await testCreateAnnouncement();
  
  // Créer un tournoi
  await testCreateTournament();
  
  console.log('=== Tests d\'envoi terminés ===');
}

// Exécuter les tests
runSendTests().catch(error => {
  console.error('Erreur lors de l\'exécution des tests:', error);
});