const axios = require('axios');
require('dotenv').config();

// URL de base de l'API
const baseUrl = 'http://localhost:5000/api';

// Headers pour les requêtes HTTP
const headers = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Fonction pour tester la récupération des équipes
async function testGetTeams() {
  try {
    console.log('Récupération des équipes...');
    const response = await axios.get(`${baseUrl}/teams`, { headers });
    
    if (response.status === 200) {
      const teams = response.data;
      console.log(`✅ ${teams.length} équipes récupérées avec succès`);
      
      if (teams.length === 0) {
        console.log('⚠️ Aucune équipe trouvée dans la base de données');
      } else {
        console.log('Première équipe:');
        console.log(JSON.stringify(teams[0], null, 2));
      }
      
      return teams;
    } else {
      console.error(`❌ Erreur lors de la récupération des équipes: ${response.status}`);
      return [];
    }
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des équipes:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return [];
  }
}

// Fonction pour tester la récupération des annonces
async function testGetAnnouncements() {
  try {
    console.log('Récupération des annonces...');
    const response = await axios.get(`${baseUrl}/announcements`, { headers });
    
    if (response.status === 200) {
      const announcements = response.data;
      console.log(`✅ ${announcements.length} annonces récupérées avec succès`);
      
      if (announcements.length === 0) {
        console.log('⚠️ Aucune annonce trouvée dans la base de données');
      } else {
        console.log('Première annonce:');
        console.log(JSON.stringify(announcements[0], null, 2));
      }
      
      return announcements;
    } else {
      console.error(`❌ Erreur lors de la récupération des annonces: ${response.status}`);
      return [];
    }
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des annonces:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return [];
  }
}

// Fonction pour tester la récupération des tournois
async function testGetTournaments() {
  try {
    console.log('Récupération des tournois...');
    const response = await axios.get(`${baseUrl}/tournaments`, { headers });
    
    if (response.status === 200) {
      const tournaments = response.data;
      console.log(`✅ ${tournaments.length} tournois récupérés avec succès`);
      
      if (tournaments.length === 0) {
        console.log('⚠️ Aucun tournoi trouvé dans la base de données');
      } else {
        console.log('Premier tournoi:');
        console.log(JSON.stringify(tournaments[0], null, 2));
      }
      
      return tournaments;
    } else {
      console.error(`❌ Erreur lors de la récupération des tournois: ${response.status}`);
      return [];
    }
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des tournois:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return [];
  }
}

// Fonction pour tester la récupération des matchs
async function testGetMatches() {
  try {
    console.log('Récupération des matchs...');
    const response = await axios.get(`${baseUrl}/matches`, { headers });
    
    if (response.status === 200) {
      const matches = response.data;
      console.log(`✅ ${matches.length} matchs récupérés avec succès`);
      
      if (matches.length === 0) {
        console.log('⚠️ Aucun match trouvé dans la base de données');
      } else {
        console.log('Premier match:');
        console.log(JSON.stringify(matches[0], null, 2));
      }
      
      return matches;
    } else {
      console.error(`❌ Erreur lors de la récupération des matchs: ${response.status}`);
      return [];
    }
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des matchs:', error.message);
    if (error.response) {
      console.error('Détails de l\'erreur:', error.response.data);
    }
    return [];
  }
}

// Fonction principale pour exécuter tous les tests de récupération
async function runGetTests() {
  console.log('=== Tests de récupération de données depuis l\'API ===');
  
  // Récupérer les équipes
  await testGetTeams();
  console.log('---------------------------------------------------');
  
  // Récupérer les annonces
  await testGetAnnouncements();
  console.log('---------------------------------------------------');
  
  // Récupérer les tournois
  await testGetTournaments();
  console.log('---------------------------------------------------');
  
  // Récupérer les matchs
  await testGetMatches();
  
  console.log('=== Tests de récupération terminés ===');
}

// Exécuter les tests
runGetTests().catch(error => {
  console.error('Erreur lors de l\'exécution des tests:', error);
});