const { exec } = require('child_process');

// Fonction pour exécuter un script Node.js
function runScript(scriptPath) {
  return new Promise((resolve, reject) => {
    console.log(`\n\n========== Exécution de ${scriptPath} ==========\n`);
    
    const process = exec(`node ${scriptPath}`, (error, stdout, stderr) => {
      if (error) {
        console.error(`Erreur lors de l'exécution de ${scriptPath}:`, error);
        reject(error);
        return;
      }
      
      if (stderr) {
        console.error(`Erreurs standard de ${scriptPath}:`, stderr);
      }
      
      resolve(stdout);
    });
    
    // Afficher la sortie en temps réel
    process.stdout.on('data', (data) => {
      console.log(data.toString());
    });
    
    process.stderr.on('data', (data) => {
      console.error(data.toString());
    });
  });
}

// Fonction principale pour exécuter tous les tests
async function runAllTests() {
  console.log('===== DÉBUT DES TESTS D\'ENVOI ET DE RÉCUPÉRATION DE DONNÉES =====');
  
  try {
    // 1. Tester l'envoi de données
    await runScript('./test_api.js');
    
    // 2. Tester la récupération de données
    await runScript('./test_api_get.js');
    
    // 3. Tester l'API de chat
    await runScript('./test_chat_api.js');
    
    console.log('\n\n===== TOUS LES TESTS SONT TERMINÉS =====');
  } catch (error) {
    console.error('Erreur lors de l\'exécution des tests:', error);
  }
}

// Exécuter tous les tests
runAllTests();