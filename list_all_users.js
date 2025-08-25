const mongoose = require('mongoose');
require('dotenv').config();

// Modèle User (copié depuis User.js)
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Veuillez fournir une adresse email valide']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const User = mongoose.model('User', userSchema);

// Configuration de la connexion MongoDB
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/efootball_tournament';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      family: 4,
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connexion à MongoDB établie avec succès');
  } catch (err) {
    console.error('❌ Erreur de connexion à MongoDB:', err.message);
    process.exit(1);
  }
};

// Fonction pour lister tous les utilisateurs
async function listAllUsers() {
  try {
    await connectDB();
    
    console.log('🔍 Recherche de tous les utilisateurs...\n');
    
    // Trouver tous les utilisateurs
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    
    if (users.length === 0) {
      console.log('❌ Aucun utilisateur trouvé dans la base de données.');
      console.log('💡 Exécutez "node create_admin.js" et "node create_test_user.js" pour créer des utilisateurs.');
    } else {
      console.log(`✅ ${users.length} utilisateur(s) trouvé(s) :\n`);
      
      // Séparer les admins et les utilisateurs normaux
      const admins = users.filter(user => user.role === 'admin');
      const normalUsers = users.filter(user => user.role === 'user');
      
      if (admins.length > 0) {
        console.log('🔐 ADMINISTRATEURS :');
        admins.forEach((user, index) => {
          console.log(`   ${index + 1}. 👤 ${user.username}`);
          console.log(`      📧 Email: ${user.email}`);
          console.log(`      🔐 Role: ${user.role}`);
          console.log(`      📅 Créé le: ${user.createdAt.toLocaleString('fr-FR')}`);
          console.log('');
        });
      }
      
      if (normalUsers.length > 0) {
        console.log('👤 UTILISATEURS NORMAUX :');
        normalUsers.forEach((user, index) => {
          console.log(`   ${index + 1}. 👤 ${user.username}`);
          console.log(`      📧 Email: ${user.email}`);
          console.log(`      🔐 Role: ${user.role}`);
          console.log(`      📅 Créé le: ${user.createdAt.toLocaleString('fr-FR')}`);
          console.log('');
        });
      }
      
      console.log('💡 Vous pouvez utiliser ces identifiants pour vous connecter');
      console.log('   dans l\'application Flutter.');
      console.log('');
      console.log('🔑 Identifiants connus :');
      console.log('   📧 admin@efootball.com / admin123 (Administrateur)');
      console.log('   📧 user@efootball.com / user123 (Utilisateur normal)');
      console.log('');
      console.log('⚠️  Note: Les mots de passe ne sont pas affichés pour des raisons de sécurité.');
    }
    
  } catch (error) {
    console.error('❌ Erreur lors de la recherche des utilisateurs:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Connexion MongoDB fermée');
  }
}

// Exécuter la recherche
listAllUsers();
