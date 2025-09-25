# Chess Multiplayer - Angular + Spring Boot

Un jeu d'échecs multijoueurs en temps réel développé avec Angular et Spring Boot.

## 🎯 Fonctionnalités

### Niveau 1 (Base)
- ✅ Authentification simple (création de compte + connexion)
- ✅ Affichage de la liste des joueurs connectés
- ✅ Invitation d'un joueur en ligne
- ✅ Notification de l'invitation avec acceptation/refus

### Niveau 2 (Fonctionnel)
- ✅ Création de la partie si l'invitation est acceptée
- ✅ Affichage d'un plateau d'échecs 8×8
- ✅ Synchronisation des coups en temps réel via WebSockets
- ✅ Persistance minimale : sauvegarde de chaque coup en DB
- ✅ Reprise de partie en cas de reconnexion

### Niveau 3 (Bonus)
- 🔄 Relecture d'une partie (en cours)
- 🔄 Validation avancée des mouvements (en cours)
- ✅ Améliorations UX (panneau latéral des coups, animations)

## 🚀 Démarrage rapide

### Prérequis
- Node.js 20+
- Java 21
- Docker (pour PostgreSQL)

### 1. Lancer la base de données
```bash
docker run -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=chess -p 5432:5432 -d postgres:16
```

### 2. Backend (Spring Boot)
```bash
cd backend
./mvnw spring-boot:run
```

Le backend sera disponible sur `http://localhost:8080`

### 3. Frontend (Angular)
```bash
# Dans le répertoire racine
npm install
npm start
```

Le frontend sera disponible sur `http://localhost:4200`

## 🎮 Utilisation

### Comptes de démonstration
- **alice** / **alice**
- **bob** / **bob**

### Scénario de test
1. Ouvrir deux onglets sur `http://localhost:4200`
2. Se connecter avec `alice` dans le premier onglet
3. Se connecter avec `bob` dans le second onglet
4. Alice invite Bob depuis le lobby
5. Bob accepte l'invitation
6. Une partie se crée automatiquement
7. Jouer quelques coups pour tester la synchronisation
8. Rafraîchir la page pour tester la reprise de partie

## 🏗️ Architecture

### Stack technique
- **Frontend**: Angular 19, TypeScript, RxJS, WebSocket (STOMP)
- **Backend**: Spring Boot 3, Spring Security, JWT, WebSocket
- **Base de données**: PostgreSQL
- **Communication**: REST API + WebSocket STOMP

### Structure du projet
```
├── src/                    # Frontend Angular
│   ├── app/
│   │   ├── components/     # Composants UI
│   │   ├── services/       # Services Angular
│   │   ├── models/         # Modèles TypeScript
│   │   └── guards/         # Guards de routage
│   └── global_styles.css   # Styles globaux
├── backend/                # Backend Spring Boot
│   └── src/main/java/com/chess/
│       ├── controller/     # Contrôleurs REST et WebSocket
│       ├── service/        # Services métier
│       ├── model/          # Entités JPA
│       ├── dto/            # Objets de transfert
│       ├── repository/     # Repositories JPA
│       ├── security/       # Configuration sécurité
│       └── config/         # Configuration Spring
└── README.md
```

## 🔧 Configuration

### Variables d'environnement (Backend)
```bash
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/chess
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=postgres
JWT_SECRET=mySecretKey123456789012345678901234567890
```

### Endpoints principaux

#### REST API
- `POST /api/auth/signup` - Création de compte
- `POST /api/auth/login` - Connexion
- `GET /api/me` - Profil utilisateur
- `GET /api/games/{id}` - Détails d'une partie

#### WebSocket
- `/ws` - Endpoint WebSocket (SockJS)
- `/topic/online` - Liste des utilisateurs en ligne
- `/topic/games/{id}` - Événements d'une partie
- `/user/queue/invitations` - Invitations personnelles

## 🎨 Interface utilisateur

L'interface utilise un design moderne inspiré des plateformes d'échecs professionnelles :
- Couleurs traditionnelles (vert/beige pour l'échiquier)
- Animations fluides et micro-interactions
- Design responsive (mobile/desktop)
- Système de notifications en temps réel
- Panneau latéral avec historique des coups

## 🔒 Sécurité

- Authentification JWT stateless
- Protection CORS configurée
- Validation des autorisations WebSocket
- Hashage des mots de passe avec BCrypt
- Guards de routage côté frontend

## 📊 Base de données

### Tables principales
- `users` - Utilisateurs
- `games` - Parties d'échecs
- `moves` - Historique des coups
- `invitations` - Invitations entre joueurs

Le schéma complet est disponible dans `backend/src/main/resources/schema.sql`

## 🧪 Tests

### Test manuel complet
1. Créer deux comptes ou utiliser alice/bob
2. Tester l'invitation et l'acceptation
3. Jouer plusieurs coups
4. Rafraîchir les pages pour tester la reprise
5. Vérifier la synchronisation temps réel

### Commandes de test
```bash
# Backend
cd backend
./mvnw test

# Frontend
npm test
```

## 🚀 Déploiement

### Production
1. Build du frontend : `npm run build`
2. Build du backend : `./mvnw clean package`
3. Configurer PostgreSQL en production
4. Déployer les artifacts

### Docker (optionnel)
```bash
# À implémenter selon les besoins de déploiement
```

## 📝 Notes techniques

### Gestion des coups
- Validation basique côté serveur (tour par tour, cases valides)
- Stockage FEN pour l'état du plateau
- Historique complet des mouvements
- Synchronisation temps réel via WebSocket

### Présence en ligne
- Gestion en mémoire des sessions WebSocket
- Diffusion automatique des changements de statut
- Nettoyage automatique à la déconnexion

### Reprise de partie
- Snapshot complet envoyé à la connexion
- Reconstruction de l'état depuis la base
- Synchronisation automatique des clients

---

**Let's run it!** 🎮

Pour toute question ou problème, vérifiez que :
1. PostgreSQL est démarré sur le port 5432
2. Le backend Spring Boot est lancé sur le port 8080
3. Le frontend Angular est accessible sur le port 4200
4. Les deux utilisateurs de test peuvent se connecter et s'inviter