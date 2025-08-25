/**
 * Script de test de connexion à MongoDB
 * 
 * Ce script tente de se connecter à MongoDB en utilisant les paramètres
 * définis dans le fichier .env et affiche des informations détaillées
 * sur la connexion et la version de MongoDB.
 */

const mongoose = require('mongoose');
require('dotenv').config();

console.log('Test de connexion à MongoDB...');
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/efootball_tournament';
console.log('URI de connexion:', mongoUri);
console.log('Version de Mongoose:', mongoose.version);

// Connexion à MongoDB
mongoose.connect(mongoUri)
  .then(async () => {
    console.log('\n✅ Connexion à MongoDB établie avec succès!');
    
    // Récupérer la version de MongoDB
    const admin = mongoose.connection.db.admin();
    const serverInfo = await admin.serverInfo();
    
    console.log('\nInformations sur le serveur MongoDB:');
    console.log('- Version:', serverInfo.version);
    console.log('- Moteur de stockage:', serverInfo.storageEngines);
    
    // Vérifier si la version est compatible avec Mongoose 8.0.0
    const versionParts = serverInfo.version.split('.');
    const majorVersion = parseInt(versionParts[0]);
    const minorVersion = parseInt(versionParts[1]);
    
    if (majorVersion < 4 || (majorVersion === 4 && minorVersion < 2)) {
      console.log('\n⚠️ AVERTISSEMENT: Votre version de MongoDB est', serverInfo.version);
      console.log('Mongoose 8.0.0 nécessite MongoDB 4.2 ou supérieur.');
      console.log('Options pour résoudre ce problème:');
      console.log('1. Mettre à jour MongoDB vers la version 4.2 ou supérieure');
      console.log('2. Rétrograder Mongoose en exécutant: node downgrade_mongoose.bat');
      console.log('3. Utiliser MongoDB Atlas (cloud)');
      console.log('\nConsultez README_MONGODB.md pour plus d\'informations.');
    } else {
      console.log('\n✅ Votre version de MongoDB est compatible avec Mongoose 8.0.0');
    }
    
    // Lister les bases de données
    const dbs = await mongoose.connection.db.admin().listDatabases();
    console.log('\nBases de données disponibles:');
    dbs.databases.forEach(db => {
      console.log(`- ${db.name}`);
    });
    
    // Vérifier si la base de données du projet existe
    const dbName = mongoUri.split('/').pop().split('?')[0];
    const dbExists = dbs.databases.some(db => db.name === dbName);
    
    if (dbExists) {
      console.log(`\n✅ La base de données '${dbName}' existe`);
      
      // Lister les collections
      const collections = await mongoose.connection.db.listCollections().toArray();
      
      if (collections.length > 0) {
        console.log('\nCollections dans la base de données:');
        collections.forEach(collection => {
          console.log(`- ${collection.name}`);
        });
      } else {
        console.log('\n⚠️ La base de données existe mais ne contient aucune collection');
        console.log('Exécutez le script de seeding pour créer les collections et ajouter des données:');
        console.log('npm run seed');
      }
    } else {
      console.log(`\n⚠️ La base de données '${dbName}' n'existe pas encore`);
      console.log('Elle sera créée automatiquement lors de la première utilisation');
      console.log('ou vous pouvez exécuter le script de configuration:');
      console.log('npm run setup');
    }
  })
  .catch(err => {
    console.error('\n❌ Erreur de connexion à MongoDB:', err.message);
    
    if (err.name === 'MongooseServerSelectionError') {
      console.log('\nCauses possibles et solutions:');
      
      if (err.message.includes('wire version')) {
        console.log('1. Incompatibilité de version:');
        console.log('   - Mongoose 8.0.0 nécessite MongoDB 4.2 ou supérieur');
        console.log('   - Exécutez downgrade_mongoose.bat pour installer une version compatible');
      }
      
      if (err.message.includes('connect ECONNREFUSED')) {
        console.log('2. Serveur MongoDB non démarré:');
        console.log('   - Vérifiez que le service MongoDB est en cours d\'exécution');
        console.log('   - Sur Windows: net start MongoDB');
      }
      
      console.log('\nPour plus d\'informations, consultez README_MONGODB.md');
    }
  })
  .finally(() => {
    // Fermer la connexion après 2 secondes pour laisser le temps d'afficher les résultats
    setTimeout(() => {
      mongoose.connection.close();
      console.log('\nConnexion fermée');
    }, 2000);
  });