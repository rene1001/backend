@echo off
echo ===================================================
echo Configuration de MongoDB pour eFootball Tournament
echo ===================================================
echo.

echo Verification de la version de MongoDB...
echo.

REM Vérifier si MongoDB est installé
mongod --version > nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo MongoDB n'est pas installe ou n'est pas dans le PATH.
    echo Veuillez installer MongoDB 4.2 ou superieur.
    echo Telechargement: https://www.mongodb.com/try/download/community
    echo.
    pause
    exit /b
)

echo MongoDB est installe.
echo.

echo Verification de la connexion a MongoDB...
echo.

REM Vérifier si le service MongoDB est en cours d'exécution
mongosh --eval "db.version()" > nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Impossible de se connecter a MongoDB.
    echo Assurez-vous que le service MongoDB est en cours d'execution.
    echo.
    echo Pour demarrer MongoDB manuellement:
    echo 1. Ouvrez une invite de commande en tant qu'administrateur
    echo 2. Executez: net start MongoDB
    echo.
    pause
    exit /b
)

echo Connexion a MongoDB reussie.
echo.

echo Creation de la base de donnees efootball_tournament...
echo.

REM Créer la base de données et les collections
mongosh --eval "use efootball_tournament; db.createCollection('teams'); db.createCollection('matches'); db.createCollection('announcements'); db.createCollection('tournaments'); db.stats();"

echo.
echo Base de donnees et collections creees avec succes.
echo.

echo Voulez-vous executer le script de seeding pour remplir la base de donnees? (O/N)
set /p choix="> "

if /i "%choix%"=="O" (
    echo.
    echo Execution du script de seeding...
    node seed.js
    echo.
    echo Si aucune erreur n'est apparue, la base de donnees a ete remplie avec succes.
) else (
    echo.
    echo Vous pouvez executer le script de seeding plus tard avec la commande: node seed.js
)

echo.
echo Configuration terminee.
echo.

echo Pour demarrer le serveur backend, executez: npm run dev
echo.

pause