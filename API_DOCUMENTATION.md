# Documentation de l'API eFootball Tournament

## Vue d'ensemble
L'API eFootball Tournament fournit toutes les fonctionnalités nécessaires pour gérer un tournoi de football, incluant la gestion des utilisateurs, des équipes, des matchs, des tournois, des annonces, du chat et des notifications.

## Base URL
```
http://localhost:5000/api
```

## Authentification
L'API utilise JWT (JSON Web Tokens) pour l'authentification. Incluez le token dans le header Authorization :
```
Authorization: Bearer <votre_token_jwt>
```

## Endpoints

### 1. Authentification (`/auth`)

#### POST `/auth/register`
Inscription d'un nouvel utilisateur
```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

#### POST `/auth/login`
Connexion d'un utilisateur
```json
{
  "email": "string",
  "password": "string"
}
```

#### GET `/auth/me`
Récupérer les informations de l'utilisateur connecté

### 2. Utilisateurs (`/users`)

#### GET `/users`
Récupérer tous les utilisateurs (admin seulement)

#### GET `/users/:id`
Récupérer un utilisateur par ID

#### PUT `/users/:id`
Mettre à jour un utilisateur

#### PUT `/users/:id/password`
Changer le mot de passe d'un utilisateur

#### PUT `/users/:id/role`
Changer le rôle d'un utilisateur (admin seulement)

#### DELETE `/users/:id`
Supprimer un utilisateur (admin seulement)

### 3. Profil (`/profile`)

#### GET `/profile`
Récupérer le profil de l'utilisateur connecté

#### PUT `/profile`
Mettre à jour le profil de l'utilisateur connecté

#### PUT `/profile/password`
Changer le mot de passe de l'utilisateur connecté

#### DELETE `/profile`
Supprimer le compte de l'utilisateur connecté

### 4. Équipes (`/teams`)

#### GET `/teams`
Récupérer toutes les équipes

#### GET `/teams/:id`
Récupérer une équipe par ID

#### POST `/teams`
Créer une nouvelle équipe (admin seulement)

#### PUT `/teams/:id`
Mettre à jour une équipe (admin seulement)

#### DELETE `/teams/:id`
Supprimer une équipe (admin seulement)

#### PUT `/teams/:id/stats`
Mettre à jour les statistiques d'une équipe (admin seulement)

#### GET `/teams/search?q=<recherche>`
Rechercher des équipes par nom ou pays

### 5. Matchs (`/matches`)

#### GET `/matches`
Récupérer tous les matchs

#### GET `/matches/:id`
Récupérer un match par ID

#### POST `/matches`
Créer un nouveau match (admin seulement)

#### PUT `/matches/:id`
Mettre à jour un match (admin seulement)

#### DELETE `/matches/:id`
Supprimer un match (admin seulement)

#### PUT `/matches/:id/score`
Mettre à jour le score d'un match (admin seulement)

#### PUT `/matches/:id/status`
Changer le statut d'un match (admin seulement)

#### GET `/matches/search`
Rechercher des matchs par équipe, phase ou statut

### 6. Tournois (`/tournaments`)

#### GET `/tournaments`
Récupérer tous les tournois

#### GET `/tournaments/:id`
Récupérer un tournoi par ID

#### POST `/tournaments`
Créer un nouveau tournoi (admin seulement)

#### PUT `/tournaments/:id`
Mettre à jour un tournoi (admin seulement)

#### DELETE `/tournaments/:id`
Supprimer un tournoi (admin seulement)

#### PUT `/tournaments/:id/phase`
Passer à la phase suivante d'un tournoi (admin seulement)

#### GET `/tournaments/search`
Rechercher des tournois par nom ou statut

### 7. Annonces (`/announcements`)

#### GET `/announcements`
Récupérer toutes les annonces

#### GET `/announcements/:id`
Récupérer une annonce par ID

#### POST `/announcements`
Créer une nouvelle annonce (admin seulement)

#### PUT `/announcements/:id`
Mettre à jour une annonce (admin seulement)

#### DELETE `/announcements/:id`
Supprimer une annonce (admin seulement)

#### PUT `/announcements/:id/important`
Marquer une annonce comme importante (admin seulement)

#### GET `/announcements/search`
Rechercher des annonces par titre ou contenu

### 8. Chat (`/chat`)

#### GET `/chat`
Récupérer les messages de chat

#### POST `/chat`
Envoyer un message de chat

#### PUT `/chat/:id`
Modifier un message de chat

#### DELETE `/chat/:id`
Supprimer un message de chat

#### GET `/chat/user/:userId`
Récupérer les messages d'un utilisateur spécifique

#### GET `/chat/search`
Rechercher des messages par contenu

### 9. Notifications (`/notifications`)

#### GET `/notifications`
Récupérer toutes les notifications de l'utilisateur connecté

#### GET `/notifications/:id`
Récupérer une notification par ID

#### PUT `/notifications/:id/read`
Marquer une notification comme lue

#### PUT `/notifications/read-all`
Marquer toutes les notifications comme lues

#### POST `/notifications`
Créer une notification

#### DELETE `/notifications/:id`
Supprimer une notification

#### DELETE `/notifications/read`
Supprimer toutes les notifications lues

## Codes de statut HTTP

- `200` - Succès
- `201` - Créé avec succès
- `400` - Requête invalide
- `401` - Non autorisé
- `403` - Accès interdit
- `404` - Ressource non trouvée
- `500` - Erreur serveur interne

## Gestion des erreurs

Toutes les erreurs retournent un objet JSON avec :
```json
{
  "message": "Description de l'erreur"
}
```

## Exemples d'utilisation

### Créer un match
```bash
curl -X POST http://localhost:5000/api/matches \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "team1": "team_id_1",
    "team2": "team_id_2",
    "date": "2024-01-15T20:00:00Z",
    "phase": "Quarts de finale"
  }'
```

### Mettre à jour le score d'un match
```bash
curl -X PUT http://localhost:5000/api/matches/match_id/score \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "score1": 2,
    "score2": 1
  }'
```

## Notes importantes

1. **Authentification** : La plupart des endpoints nécessitent un token JWT valide
2. **Permissions** : Certaines opérations sont réservées aux administrateurs
3. **Validation** : Toutes les données sont validées côté serveur
4. **Performance** : L'API utilise des index MongoDB pour optimiser les requêtes
5. **Sécurité** : Les mots de passe sont hachés avec bcrypt
6. **Rate Limiting** : L'API limite le nombre de requêtes par IP

## Support

Pour toute question ou problème, consultez les logs du serveur ou contactez l'équipe de développement.
