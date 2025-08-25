# Guide de configuration MongoDB pour eFootball Tournament

## Problème identifié

L'erreur que vous rencontrez indique que votre version de MongoDB est incompatible avec la version de Mongoose utilisée dans le projet:

```
MongooseServerSelectionError: Server at localhost:27017 reports maximum wire version 7, but this version of the Node.js Driver requires at least 8 (MongoDB 4.2)
```

Cela signifie que:
- Vous utilisez Mongoose 8.0.0 (comme indiqué dans package.json)
- Cette version nécessite MongoDB 4.2 ou supérieur
- Votre installation actuelle de MongoDB est antérieure à la version 4.2

## Solutions possibles

### Option 1: Mettre à jour MongoDB (Recommandé)

1. Téléchargez et installez MongoDB 4.2 ou supérieur depuis [le site officiel de MongoDB](https://www.mongodb.com/try/download/community)
2. Assurez-vous que l'ancien service MongoDB est arrêté
3. Démarrez le nouveau service MongoDB
4. Créez la base de données `efootball_tournament`

### Option 2: Utiliser MongoDB Atlas (Cloud)

1. Créez un compte gratuit sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Créez un nouveau cluster
3. Configurez un utilisateur de base de données et les règles de réseau
4. Obtenez votre chaîne de connexion et mettez à jour le fichier `.env`:
   ```
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/efootball_tournament
   ```

### Option 3: Rétrograder Mongoose (Solution temporaire)

Si vous ne pouvez pas mettre à jour MongoDB, vous pouvez rétrograder Mongoose:

1. Ouvrez un terminal dans le dossier backend
2. Exécutez: `npm uninstall mongoose`
3. Puis: `npm install mongoose@6.10.0`
4. Cette version est compatible avec les versions plus anciennes de MongoDB

## Création de la base de données

Une fois MongoDB correctement configuré:

1. Ouvrez MongoDB Compass (interface graphique) ou MongoDB Shell
2. Connectez-vous à votre serveur MongoDB
3. Créez une nouvelle base de données nommée `efootball_tournament`
4. Créez les collections suivantes (elles peuvent aussi être créées automatiquement lors du seeding):
   - `teams`
   - `matches`
   - `announcements`
   - `tournaments`

## Exécution du script de seeding

Pour remplir la base de données avec des données initiales:

1. Assurez-vous que MongoDB est en cours d'exécution
2. Vérifiez que le fichier `.env` contient la bonne URI de connexion
3. Ouvrez un terminal dans le dossier backend
4. Exécutez: `node seed.js`

## Structure de la base de données

La base de données `efootball_tournament` contient les collections suivantes:

### Collection: teams
```javascript
{
  name: String,          // Nom de l'équipe
  country: String,       // Pays d'origine
  wins: Number,          // Nombre de victoires
  losses: Number,        // Nombre de défaites
  logo: String,          // URL du logo
  players: [             // Liste des joueurs
    {
      name: String,     // Nom du joueur
      position: String,  // Position (Attaquant, Milieu, etc.)
      rating: Number     // Note du joueur
    }
  ],
  createdAt: Date        // Date de création
}
```

### Collection: matches
```javascript
{
  team1: ObjectId,       // Référence à l'équipe 1
  team2: ObjectId,       // Référence à l'équipe 2
  score1: Number,         // Score de l'équipe 1
  score2: Number,         // Score de l'équipe 2
  date: Date,             // Date du match
  phase: String,          // Phase du tournoi (Groupe, Quart de finale, etc.)
  isCompleted: Boolean,   // Match terminé ou non
  streamUrl: String,      // URL du stream
  highlights: String,     // URL des temps forts
  createdAt: Date         // Date de création
}
```

### Collection: announcements
```javascript
{
  title: String,          // Titre de l'annonce
  content: String,        // Contenu de l'annonce
  date: Date,             // Date de publication
  imageUrl: String,       // URL de l'image
  isImportant: Boolean,   // Annonce importante ou non
  createdAt: Date         // Date de création
}
```

### Collection: tournaments
```javascript
{
  name: String,           // Nom du tournoi
  finaleDate: Date,       // Date de la finale
  nextPhaseDate: Date,    // Date de la prochaine phase
  nextPhaseName: String,  // Nom de la prochaine phase
  teamsRegistered: Number, // Nombre d'équipes inscrites
  totalTeams: Number,     // Nombre total d'équipes
  streamUrl: String,      // URL du stream
  status: String,         // Statut (upcoming, ongoing, completed)
  rules: String,          // Règles du tournoi
  prizes: [               // Liste des prix
    {
      rank: Number,      // Classement
      description: String, // Description du prix
      value: Number       // Valeur du prix
    }
  ],
  createdAt: Date         // Date de création
}
```

## Vérification de la connexion

Pour vérifier que la connexion à MongoDB fonctionne correctement:

1. Assurez-vous que MongoDB est en cours d'exécution
2. Exécutez: `node -e "require('./server.js')"`
3. Vous devriez voir le message: "Connexion à MongoDB établie"

Si vous rencontrez toujours des problèmes, vérifiez les logs d'erreur pour plus de détails.