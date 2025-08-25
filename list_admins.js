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

// Fonction pour lister les administrateurs
async function listAdmins() {
  try {
    await connectDB();
    
    console.log('🔍 Recherche des administrateurs...\n');
    
    // Trouver tous les utilisateurs avec le rôle admin
    const admins = await User.find({ role: 'admin' }).select('-password');
    
    if (admins.length === 0) {
      console.log('❌ Aucun administrateur trouvé dans la base de données.');
      console.log('💡 Exécutez "node create_admin.js" pour créer un administrateur.');
    } else {
      console.log(`✅ ${admins.length} administrateur(s) trouvé(s) :\n`);
      
      admins.forEach((admin, index) => {
        console.log(`${index + 1}. 👤 ${admin.username}`);
        console.log(`   📧 Email: ${admin.email}`);
        console.log(`   🔐 Role: ${admin.role}`);
        console.log(`   📅 Créé le: ${admin.createdAt.toLocaleString('fr-FR')}`);
        console.log('');
      });
      
      console.log('💡 Vous pouvez utiliser ces identifiants pour vous connecter');
      console.log('   en tant qu\'administrateur dans l\'application Flutter.');
      console.log('');
      console.log('⚠️  Note: Les mots de passe ne sont pas affichés pour des raisons de sécurité.');
      console.log('   Si vous ne connaissez pas le mot de passe, vous devrez le réinitialiser.');
    }
    
  } catch (error) {
    console.error('❌ Erreur lors de la recherche des administrateurs:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Connexion MongoDB fermée');
  }
}

// Exécuter la recherche
listAdmins();
