module.exports = {
  // Configuration de l'API
  api: {
    version: '1.0.0',
    name: 'eFootball Tournament API',
    description: 'API pour la gestion des tournois eFootball',
    baseUrl: process.env.API_BASE_URL || '/api',
    port: process.env.PORT || 5000
  },

  // Configuration de la sécurité
  security: {
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
    bcryptRounds: 10,
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100 // limite chaque IP à 100 requêtes par fenêtre
    }
  },

  // Configuration de la base de données
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/efootball_tournament',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      family: 4
    }
  },

  // Configuration des CORS
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  },

  // Configuration des limites
  limits: {
    bodyParser: {
      limit: '10mb'
    },
    upload: {
      maxFileSize: 5 * 1024 * 1024 // 5MB
    }
  },

  // Configuration des logs
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: 'combined'
  },

  // Configuration des notifications
  notifications: {
    maxPerUser: 50,
    retentionDays: 30
  },

  // Configuration du chat
  chat: {
    maxMessageLength: 500,
    editTimeLimit: 5 * 60 * 1000, // 5 minutes
    maxMessagesPerRequest: 50
  },

  // Configuration des matchs
  matches: {
    maxScore: 99,
    validStatuses: ['scheduled', 'live', 'finished', 'cancelled', 'postponed']
  },

  // Configuration des équipes
  teams: {
    maxNameLength: 50,
    maxCountryLength: 50,
    maxPlayers: 25
  }
};
