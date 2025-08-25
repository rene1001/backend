# Configuration MongoDB pour eFootball Tournament

## Problème de compatibilité

L'erreur que vous rencontrez est due à une incompatibilité entre la version de Mongoose utilisée dans le projet (8.0.0) et votre version de MongoDB. Mongoose 8.0.0 nécessite MongoDB 4.2 ou supérieur.

## Solutions proposées

Nous avons créé plusieurs fichiers pour vous aider à résoudre ce problème :

### 1. Fichiers de configuration

- `setup_mongodb.md` : Guide détaillé expliquant les différentes options pour configurer MongoDB
- `mongodb_setup.js` : Description des collections et de leur structure
- `.env` (modifié) : Options de connexion alternatives pour MongoDB

### 2. Scripts utilitaires

- `setup_mongodb.bat` : Script Windows pour configurer automatiquement la base de données
- `downgrade_mongoose.bat` : Script pour rétrograder Mongoose à une version compatible

### 3. Modifications du package.json

- Ajout des scripts `seed` et `setup`
- Ajout d'informations sur les versions alternatives de Mongoose

## Options pour résoudre le problème

### Option 1 : Mettre à jour MongoDB (Recommandé)

1. Téléchargez et installez MongoDB 4.2 ou supérieur
2. Exécutez `setup_mongodb.bat` pour configurer la base de données
3. Lancez le serveur avec `npm run dev`

### Option 2 : Utiliser MongoDB Atlas (Cloud)

1. Créez un compte sur MongoDB Atlas
2. Configurez un cluster et obtenez votre chaîne de connexion
3. Modifiez le fichier `.env` pour utiliser cette chaîne de connexion
4. Lancez le serveur avec `npm run dev`

### Option 3 : Rétrograder Mongoose (Solution rapide)

1. Exécutez `downgrade_mongoose.bat`
2. Lancez le serveur avec `npm run dev`

## Structure de la base de données

La base de données `efootball_tournament` contient les collections suivantes :

- `teams` : Équipes participant au tournoi
- `matches` : Matchs programmés et résultats
- `announcements` : Annonces et actualités
- `tournaments` : Informations sur les tournois

Pour plus de détails sur la structure de chaque collection, consultez le fichier `mongodb_setup.js`.

## Commandes utiles

- `npm run setup` : Exécute le script de configuration de MongoDB
- `npm run seed` : Remplit la base de données avec des données initiales
- `npm run dev` : Démarre le serveur en mode développement

## Besoin d'aide supplémentaire ?

Consultez le fichier `setup_mongodb.md` pour des instructions détaillées sur chaque étape de la configuration.