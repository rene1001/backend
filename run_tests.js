/**
 * Script pour exécuter tous les tests backend
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Couleurs pour la console
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m'
};

// Fonction pour afficher un message formaté
function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

// Fonction pour exécuter un test
function runTest(testFile) {
  const testName = path.basename(testFile);
  log(`\n${colors.bright}${colors.blue}Exécution du test: ${testName}${colors.reset}\n`);
  
  try {
    execSync(`npx jest ${testFile}`, { stdio: 'inherit' });
    log(`\n${colors.green}✓ Test réussi: ${testName}${colors.reset}\n`);
    return true;
  } catch (error) {
    log(`\n${colors.red}✗ Test échoué: ${testName}${colors.reset}\n`);
    return false;
  }
}

// Fonction principale
function runAllTests() {
  log(`\n${colors.bright}${colors.magenta}=== DÉMARRAGE DES TESTS BACKEND ===${colors.reset}\n`);
  
  // Vérifier que le serveur est en cours d'exécution
  log(`${colors.yellow}Assurez-vous que le serveur backend est en cours d'exécution sur http://localhost:5000${colors.reset}\n`);
  
  // Récupérer tous les fichiers de test
  const testsDir = path.join(__dirname, 'tests');
  const testFiles = fs.readdirSync(testsDir)
    .filter(file => file.endsWith('.test.js') || file.endsWith('.spec.js'))
    .map(file => path.join(testsDir, file));
  
  log(`${colors.bright}Tests trouvés: ${testFiles.length}${colors.reset}`);
  
  // Exécuter chaque test
  const results = {};
  let successCount = 0;
  
  for (const testFile of testFiles) {
    const testName = path.basename(testFile);
    const success = runTest(testFile);
    results[testName] = success;
    if (success) successCount++;
  }
  
  // Afficher le résumé
  log(`\n${colors.bright}${colors.magenta}=== RÉSUMÉ DES TESTS ===${colors.reset}\n`);
  
  for (const [testName, success] of Object.entries(results)) {
    const statusColor = success ? colors.green : colors.red;
    const statusSymbol = success ? '✓' : '✗';
    log(`${statusColor}${statusSymbol} ${testName}${colors.reset}`);
  }
  
  const totalTests = testFiles.length;
  const successRate = (successCount / totalTests) * 100;
  
  log(`\n${colors.bright}Résultat: ${successCount}/${totalTests} tests réussis (${successRate.toFixed(2)}%)${colors.reset}\n`);
  
  if (successCount === totalTests) {
    log(`${colors.green}${colors.bright}Tous les tests ont réussi!${colors.reset}\n`);
  } else {
    log(`${colors.red}${colors.bright}Certains tests ont échoué.${colors.reset}\n`);
  }
}

// Exécuter tous les tests
runAllTests();