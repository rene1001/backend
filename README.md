# Backend pour l'application de tournoi eFootball

Ce backend utilise Node.js, Express et MongoDB pour fournir une API RESTful à l'application Flutter de tournoi eFootball.

## Installation

1. Assurez-vous d'avoir Node.js et MongoDB installés sur votre machine
2. Clonez ce dépôt
3. Installez les dépendances :

```bash
cd backend
npm install
```

4. Créez un fichier `.env` à la racine du dossier backend avec les variables suivantes :

```
MONGODB_URI=mongodb://localhost:27017/efootball_tournament
PORT=5000
NODE_ENV=development
```

## Démarrage

```bash
# Mode développement
npm run dev

# Mode production
npm start
```

Le serveur démarrera sur le port 5000 par défaut (ou le port spécifié dans le fichier .env).

## Structure de l'API

### Équipes
- GET `/api/teams` - Récupérer toutes les équipes
- GET `/api/teams/:id` - Récupérer une équipe par ID
- POST `/api/teams` - Créer une nouvelle équipe

### Matchs
- GET `/api/matches` - Récupérer tous les matchs
- GET `/api/matches/:id` - Récupérer un match par ID
- POST `/api/matches` - Créer un nouveau match

### Annonces
- GET `/api/announcements` - Récupérer toutes les annonces
- GET `/api/announcements/:id` - Récupérer une annonce par ID
- POST `/api/announcements` - Créer une nouvelle annonce

### Tournois
- GET `/api/tournaments` - Récupérer tous les tournois
- GET `/api/tournaments/:id` - Récupérer un tournoi par ID
- POST `/api/tournaments` - Créer un nouveau tournoi