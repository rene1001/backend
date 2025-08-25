# Fonctionnalité de Chat pour l'Application de Tournoi eFootball

## Introduction

Ce document explique comment utiliser et tester la nouvelle fonctionnalité de chat implémentée dans l'application de tournoi eFootball. Cette fonctionnalité permet aux utilisateurs d'échanger des messages en temps réel dans l'application.

## Structure des fichiers

### Backend

- `models/ChatMessage.js` : Définit le modèle de données pour les messages de chat
- `routes/chat.js` : Implémente les routes API pour récupérer et envoyer des messages
- `test_chat_api.js` : Script pour tester l'API de chat
- `run_all_tests.js` : Script pour exécuter tous les tests d'API

### Frontend (Flutter)

- `lib/models/chat_message.dart` : Définit le modèle de données côté client
- `lib/services/api_service.dart` : Contient les méthodes pour interagir avec l'API de chat
- `lib/providers/tournament_provider.dart` : Gère l'état des messages de chat dans l'application

## Modèle de données ChatMessage

Le modèle de message de chat contient les champs suivants :

- `userId` : Identifiant de l'utilisateur qui a envoyé le message
- `userName` : Nom d'affichage de l'utilisateur
- `content` : Contenu du message
- `timestamp` : Date et heure d'envoi du message

## API de Chat

L'API de chat expose deux endpoints :

- `GET /api/chat` : Récupère les 50 derniers messages de chat, triés par date (du plus récent au plus ancien)
- `POST /api/chat` : Envoie un nouveau message de chat

## Comment tester

### Prérequis

1. Assurez-vous que MongoDB est installé et en cours d'exécution
2. Assurez-vous que les dépendances Node.js sont installées (`npm install` dans le dossier `backend`)

### Tester l'API de chat

1. Démarrez le serveur backend :
   ```
   cd backend
   npm start
   ```

2. Exécutez le script de test de chat :
   ```
   node test_chat_api.js
   ```

3. Pour tester toutes les API (équipes, matchs, annonces, tournois et chat) :
   ```
   node run_all_tests.js
   ```

## Modifications apportées

1. Création du modèle `ChatMessage` dans le backend
2. Implémentation des routes API pour le chat
3. Mise à jour du serveur pour inclure les routes de chat
4. Suppression des données fictives dans `api_service.dart` et `tournament_provider.dart`
5. Création de scripts de test pour valider le fonctionnement de l'API

## Remarques importantes

- Les messages sont limités aux 50 plus récents pour optimiser les performances
- En cas d'erreur de connexion à l'API, l'application affichera une liste vide au lieu de données fictives
- Tous les messages sont stockés dans la collection `chatmessages` de MongoDB