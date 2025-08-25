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

// Fonction pour créer un administrateur
async function createAdmin() {
  try {
    await connectDB();
    
    // Vérifier si l'admin existe déjà
    const existingAdmin = await User.findOne({ email: 'admin@efootball.com' });
    if (existingAdmin) {
      console.log('⚠️  Un administrateur existe déjà avec l\'email admin@efootball.com');
      console.log('   Username:', existingAdmin.username);
      console.log('   Role:', existingAdmin.role);
      console.log('   Créé le:', existingAdmin.createdAt);
      return;
    }
    
    // Créer le nouvel administrateur
    const adminUser = new User({
      username: 'admin',
      email: 'admin@efootball.com',
      password: 'admin123',
      role: 'admin'
    });
    
    await adminUser.save();
    
    console.log('✅ Administrateur créé avec succès !');
    console.log('📧 Email: admin@efootball.com');
    console.log('🔑 Mot de passe: admin123');
    console.log('👤 Username: admin');
    console.log('🔐 Role: admin');
    console.log('');
    console.log('💡 Vous pouvez maintenant vous connecter avec ces identifiants');
    console.log('   dans l\'application Flutter pour accéder aux fonctionnalités d\'administration.');
    
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'administrateur:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Connexion MongoDB fermée');
  }
}

// Exécuter la création de l'admin
createAdmin();
