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

// Middleware pour hacher le mot de passe
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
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

// Fonction pour créer un utilisateur de test
async function createTestUser() {
  try {
    await connectDB();
    
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email: 'user@efootball.com' });
    if (existingUser) {
      console.log('⚠️  Un utilisateur existe déjà avec l\'email user@efootball.com');
      console.log('   Username:', existingUser.username);
      console.log('   Role:', existingUser.role);
      console.log('   Créé le:', existingUser.createdAt);
      return;
    }
    
    // Créer le nouvel utilisateur
    const testUser = new User({
      username: 'testuser',
      email: 'user@efootball.com',
      password: 'user123',
      role: 'user'
    });
    
    await testUser.save();
    
    console.log('✅ Utilisateur de test créé avec succès !');
    console.log('');
    console.log('🔑 Identifiants de connexion :');
    console.log('   📧 Email: user@efootball.com');
    console.log('   🔑 Mot de passe: user123');
    console.log('   👤 Username: testuser');
    console.log('   🔐 Role: user');
    console.log('');
    console.log('💡 Vous pouvez maintenant vous connecter avec ces identifiants');
    console.log('   dans l\'application Flutter pour tester les fonctionnalités utilisateur.');
    console.log('');
    console.log('📋 Comparaison des rôles :');
    console.log('   👤 Utilisateur normal (user@efootball.com) :');
    console.log('      - Accès aux fonctionnalités de base');
    console.log('      - Pas d\'accès aux fonctionnalités d\'administration');
    console.log('');
    console.log('   🔐 Administrateur (admin@efootball.com) :');
    console.log('      - Accès à toutes les fonctionnalités');
    console.log('      - Panneau d\'administration');
    console.log('      - Gestion complète du système');
    
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'utilisateur de test:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Connexion MongoDB fermée');
  }
}

// Exécuter la création de l'utilisateur de test
createTestUser();
