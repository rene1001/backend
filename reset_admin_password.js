const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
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

// Fonction pour réinitialiser le mot de passe de l'admin
async function resetAdminPassword() {
  try {
    await connectDB();
    
    console.log('🔍 Recherche de l\'administrateur...\n');
    
    // Trouver l'administrateur existant
    const admin = await User.findOne({ email: 'admin@efootball.com' });
    
    if (!admin) {
      console.log('❌ Aucun administrateur trouvé avec l\'email admin@efootball.com');
      console.log('💡 Exécutez "node create_admin.js" pour créer un administrateur.');
      return;
    }
    
    console.log(`✅ Administrateur trouvé: ${admin.username}`);
    console.log(`📧 Email: ${admin.email}`);
    console.log(`🔐 Role: ${admin.role}`);
    console.log('');
    
    // Nouveau mot de passe
    const newPassword = 'admin123';
    
    // Hacher le nouveau mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    // Mettre à jour le mot de passe
    admin.password = hashedPassword;
    await admin.save();
    
    console.log('✅ Mot de passe de l\'administrateur réinitialisé avec succès !');
    console.log('');
    console.log('🔑 Nouveaux identifiants de connexion :');
    console.log('   📧 Email: admin@efootball.com');
    console.log('   🔑 Mot de passe: admin123');
    console.log('   👤 Username: Admin');
    console.log('   🔐 Role: admin');
    console.log('');
    console.log('💡 Vous pouvez maintenant vous connecter avec ces identifiants');
    console.log('   dans l\'application Flutter pour accéder aux fonctionnalités d\'administration.');
    
  } catch (error) {
    console.error('❌ Erreur lors de la réinitialisation du mot de passe:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Connexion MongoDB fermée');
  }
}

// Exécuter la réinitialisation
resetAdminPassword();
