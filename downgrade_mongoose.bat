@echo off
echo ===================================================
echo Retrogradation de Mongoose pour compatibilite
echo ===================================================
echo.

echo Cette operation va retrograder Mongoose de la version 8.0.0 a la version 6.10.0
echo qui est compatible avec les anciennes versions de MongoDB (< 4.2).
echo.
echo Voulez-vous continuer? (O/N)
set /p choix="> "

if /i "%choix%"=="O" (
    echo.
    echo Desinstallation de Mongoose 8.0.0...
    call npm uninstall mongoose
    
    echo.
    echo Installation de Mongoose 6.10.0...
    call npm install mongoose@6.10.0
    
    echo.
    echo Mongoose a ete retrograde avec succes a la version 6.10.0.
    echo Vous pouvez maintenant demarrer le serveur avec: npm run dev
) else (
    echo.
    echo Operation annulee.
)

echo.
pause