@echo off
echo ===== DEMARRAGE DU SERVEUR ET EXECUTION DES TESTS =====

REM Vérifier si MongoDB est en cours d'exécution
echo Vérification de MongoDB...
mongod --version >nul 2>&1
if %errorlevel% neq 0 (
    echo MongoDB n'est pas installé ou n'est pas dans le PATH.
    echo Veuillez installer MongoDB ou exécuter setup_mongodb.bat.
    exit /b 1
)

REM Installer les dépendances si nécessaire
if not exist node_modules (
    echo Installation des dépendances...
    call npm install
)

REM Démarrer le serveur en arrière-plan
echo Démarrage du serveur...
start /B cmd /c "node server.js > server_log.txt 2>&1"

REM Attendre que le serveur démarre
echo Attente du démarrage du serveur...
timeout /t 5 /nobreak > nul

REM Exécuter les tests
echo.
echo ===== EXECUTION DES TESTS =====
echo.

REM Exécuter le script de seeding
echo Exécution du script de seeding...
node seed.js

REM Exécuter le script de test des messages de chat
echo.
echo Exécution du test des messages de chat...
node test_chat_seed.js

REM Exécuter le script de test complet
echo.
echo Exécution des tests API...
node run_all_tests.js

echo.
echo ===== TESTS TERMINÉS =====
echo.
echo Le serveur continue de fonctionner en arrière-plan.
echo Pour l'arrêter, fermez la fenêtre de commande ou utilisez Ctrl+C.
echo.