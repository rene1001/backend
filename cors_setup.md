# Configuration CORS pour le Backend

## Problème identifié
Votre app Flutter ne peut pas se connecter au backend à cause des erreurs CORS (Cross-Origin Resource Sharing).

## Solutions selon votre backend

### Si vous utilisez Node.js/Express :
```javascript
const cors = require('cors');

// Activer CORS pour toutes les origines
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  credentials: true
}));

// Ou plus simplement
app.use(cors());
```

### Si vous utilisez Python/Flask :
```python
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})
```

### Si vous utilisez Python/FastAPI :
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Si vous utilisez PHP :
```php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, Accept");
```

## Vérifications importantes

1. **Assurez-vous que votre backend écoute sur toutes les interfaces** :
   - `0.0.0.0:5000` au lieu de `127.0.0.1:5000`
   - Cela permettra l'accès depuis l'émulateur Android

2. **Vérifiez que le port 5000 n'est pas bloqué par le firewall**

3. **Testez votre API localement** :
   ```bash
   curl http://localhost:5000/api/auth/login
   ```

## URLs recommandées par plateforme

- **Émulateur Android** : `http://10.0.2.2:5000/api`
- **Simulateur iOS** : `http://127.0.0.1:5000/api`
- **Web** : `http://localhost:5000/api`
- **Desktop** : `http://localhost:5000/api`
