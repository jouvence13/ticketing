# Application de Vente de Tickets

Application Web de Vente & Contrôle de Billets (QR Code)

Une application web complète dédiée à la vente, la gestion et le contrôle d'accès aux événements grâce à des billets numériques et un système de scan QR.
L'objectif principal est de réduire fortement les longues files d'attente à l'entrée causées par la vérification manuelle des tickets papier, en proposant un contrôle rapide, fiable et sécurisé via smartphone.

## Fonctionnalités

### Pour les acheteurs (user):
- 📝 Inscription et connexion avec récupération de mot de passe
- 🎫 Parcourir et acheter des tickets (plusieurs types disponibles)
- 📱 Voir mes tickets achetés avec QR codes dynamiques
- ⭐ Ajouter des événements aux favoris
- 💬 Laisser des avis et notes sur les événements
- 🔐 Authentification sécurisée avec JWT

### Pour les organisateurs (organizer):
- 📅 Créer et gérer des événements
- 🎟️ Définir plusieurs types de tickets (Standard, VIP, Early Bird, etc.)
- 📊 Voir les statistiques de vente avancées avec graphiques
- 📈 Dashboard en temps réel (revenus, attendance, scans)
- 🔍 Voir tous les tickets vendus
- 👥 Gérer les agents scanners et leurs permissions
- 📍 Créer et gérer des points d'entrée multiples
- 📱 Scanner les tickets aux différents points d'entrée
- 🎯 Politique d'entrée personnalisable (unique, multiple, par jour)
- 📤 Exporter les données en CSV

### Pour les scanners (agents):
- 📱 Scanner les tickets avec caméra
- 🚪 Accès uniquement aux points d'entrée assignés
- ✅ Validation en temps réel avec direction (IN/OUT)
- 🔐 QR codes dynamiques avec sécurité HMAC

### Pour les administrateurs (admin):
- 👥 Gérer tous les utilisateurs et leurs rôles
- 🎫 Annuler et rembourser des tickets
- 📊 Accès complet aux statistiques globales
- 🔧 Contrôle total du système

## Architecture

### Backend (Node.js + Express + TypeScript)
- **Port**: 5000
- **Base de données**: MySQL avec Prisma ORM
- **API RESTful** avec authentification JWT
- Génération de codes QR statiques et dynamiques (sécurité HMAC)
- Limite de taille de requête: 50MB

### Frontend (React + TypeScript)
- **Port**: 3000
- Interface réactive et moderne
- Scan QR en temps réel avec `html5-qrcode`
- Graphiques interactifs avec Recharts
- Gestion d'état avec React Context API
- Navigation avec React Router v6

## Installation

### Prérequis
- Node.js (v16+)
- MySQL 8.0+
- Git

### Configuration

1. **Backend**:
```bash
cd backend
npm install

# Configuration de la base de données
# Créer un fichier .env avec:
DATABASE_URL="mysql://user:password@localhost:3306/ticketing_db"
JWT_SECRET="votre_secret_jwt_tres_long_et_securise"
PORT=5000

# Migrations Prisma
npx prisma generate
npx prisma migrate dev

# Démarrer le serveur
npm run dev
```

2. **Frontend**:
```bash
cd frontend
npm install
npm start
```

L'application sera accessible à `http://localhost:3000`

## Base de données

### Modèles Prisma

#### User
- Rôles: `user`, `organizer`, `scanner`, `admin`
- Gestion des mots de passe avec bcrypt
- Support de récupération de mot de passe (resetPasswordToken, resetPasswordExpires)

#### Event
- Informations complètes (titre, description, date, lieu, prix, capacité, catégorie)
- Image de l'événement
- Relations: tickets, favoris, avis

#### TicketType
- Types personnalisables par événement
- Prix individuel, disponibilité
- Politique d'entrée: `SINGLE_ENTRY`, `MULTIPLE_ENTRY`, `DAY_PASS`

#### Ticket
- Numéro unique généré automatiquement
- QR code statique
- Statut: `active`, `blocked`, `cancelled`, `refunded`
- Support d'annulation et de remboursement

#### EntryPoint
- Points d'entrée multiples par événement
- Nom, description, statut actif/inactif

#### AgentPermission
- Attribution des agents aux points d'entrée
- Contrôle d'accès granulaire

#### TicketScan
- Historique complet des scans
- Direction (IN/OUT)
- Point d'entrée et agent associés

#### Favorite & Review
- Système de favoris et d'avis

## Utilisation

### Inscription
1. Cliquez sur "Inscription"
2. Choisissez votre rôle (Acheteur ou Organisateur)
3. Complétez vos informations
4. Connectez-vous

### Acheter des tickets
1. Parcourez les événements disponibles
2. Cliquez sur un événement pour voir les détails
3. Sélectionnez le type de ticket souhaité
4. Choisissez la quantité
5. Confirmez l'achat

### Gérer les agents (Organisateurs)
1. Allez dans "Gestion des Agents"
2. Créez un nouvel agent avec email/mot de passe
3. Créez des points d'entrée pour vos événements
4. Assignez les agents aux points d'entrée souhaités

### Scanner des tickets (Scanners)
1. Connectez-vous avec votre compte scanner
2. Allez à la section "Scanner"
3. Sélectionnez votre point d'entrée
4. Choisissez la direction (Entrée/Sortie)
5. Autorisez l'accès à la caméra
6. Pointez la caméra vers le code QR du ticket
7. Le ticket sera validé automatiquement

### Voir les statistiques (Organisateurs)
1. Allez dans "Statistiques"
2. Sélectionnez un événement ou voir les stats globales
3. Consultez:
   - Ventes par jour (30 derniers jours)
   - Scans par heure (24 dernières heures)
   - Revenus par type de ticket
   - Distribution des statuts
   - Statistiques en temps réel

## Structure des dossiers

```
ticketing/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma           # Schéma de base de données
│   │   └── migrations/             # Migrations Prisma
│   ├── src/
│   │   ├── models/
│   │   │   ├── User.ts            # Modèle utilisateur
│   │   │   ├── Event.ts           # Modèle événement
│   │   │   └── Ticket.ts          # Modèle ticket
│   │   ├── routes/
│   │   │   ├── authRoutes.ts      # Routes d'authentification
│   │   │   ├── eventRoutes.ts     # Routes événements
│   │   │   ├── ticketRoutes.ts    # Routes tickets
│   │   │   ├── favoriteRoutes.ts  # Routes favoris
│   │   │   ├── reviewRoutes.ts    # Routes avis
│   │   │   ├── agentRoutes.ts     # Routes gestion agents
│   │   │   ├── statsRoutes.ts     # Routes statistiques
│   │   │   └── adminRoutes.ts     # Routes admin
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── eventController.ts
│   │   │   ├── ticketController.ts
│   │   │   ├── favoriteController.ts
│   │   │   ├── reviewController.ts
│   │   │   ├── agentController.ts
│   │   │   ├── statsController.ts
│   │   │   └── adminController.ts
│   │   ├── middleware/
│   │   │   └── auth.ts            # Middleware JWT
│   │   ├── utils/
│   │   │   └── prisma.ts          # Client Prisma
│   │   └── server.ts              # Point d'entrée
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   ├── AuthPage.tsx
│   │   │   ├── ForgotPasswordPage.tsx
│   │   │   ├── ResetPasswordPage.tsx
│   │   │   ├── EventsList.tsx
│   │   │   ├── EventDetailsPage.tsx
│   │   │   ├── MyTicketsPage.tsx
│   │   │   ├── CreateEventPage.tsx
│   │   │   ├── MyEventsPage.tsx
│   │   │   ├── EventStatsPage.tsx
│   │   │   ├── ScannerPage.tsx
│   │   │   ├── AgentManagementPage.tsx
│   │   │   ├── AdvancedStatsPage.tsx
│   │   │   └── AdminPage.tsx
│   │   ├── components/           # Composants réutilisables
│   │   ├── context/
│   │   │   └── AuthContext.tsx   # Contexte d'authentification
│   │   ├── services/
│   │   │   └── api.ts            # Services API
│   │   ├── styles/               # Fichiers CSS
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── public/
│   │   └── index.html
│   └── package.json
├── README.md
└── PRISMA_SETUP.md              # Guide de configuration Prisma
```

## API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/profile` - Profil utilisateur
- `POST /api/auth/forgot-password` - Demande de réinitialisation
- `POST /api/auth/reset-password` - Réinitialiser le mot de passe

### Événements
- `GET /api/events` - Lister tous les événements
- `GET /api/events/:id` - Détails d'un événement
- `POST /api/events` - Créer un événement (organisateur)
- `PUT /api/events/:id` - Modifier un événement
- `DELETE /api/events/:id` - Supprimer un événement
- `GET /api/events/my-events` - Mes événements (organisateur)
- `GET /api/events/:id/stats` - Statistiques d'un événement

### Tickets
- `POST /api/tickets/buy` - Acheter des tickets
- `GET /api/tickets/my-tickets` - Mes tickets achetés
- `POST /api/tickets/scan` - Scanner un ticket
- `GET /api/tickets/event/:eventId` - Tickets d'un événement
- `GET /api/tickets/:id/qr` - QR code dynamique sécurisé
- `POST /api/tickets/:id/cancel` - Annuler un ticket (admin)
- `POST /api/tickets/:id/refund` - Rembourser un ticket (admin)

### Favoris
- `POST /api/favorites/:eventId` - Ajouter aux favoris
- `DELETE /api/favorites/:eventId` - Retirer des favoris
- `GET /api/favorites` - Mes favoris
- `GET /api/favorites/:eventId` - Vérifier si favori

### Avis
- `POST /api/reviews/event/:eventId` - Créer un avis
- `GET /api/reviews/event/:eventId` - Avis d'un événement
- `DELETE /api/reviews/:id` - Supprimer un avis

### Gestion des agents (organisateur/admin)
- `POST /api/agents/agents` - Créer un agent scanner
- `GET /api/agents/agents` - Lister tous les agents
- `GET /api/agents/agents/:agentId/permissions` - Permissions d'un agent
- `POST /api/agents/entry-points` - Créer un point d'entrée
- `GET /api/agents/entry-points/event/:eventId` - Points d'entrée d'un événement
- `PUT /api/agents/entry-points/:id` - Modifier un point d'entrée
- `DELETE /api/agents/entry-points/:id` - Supprimer un point d'entrée
- `POST /api/agents/permissions` - Assigner un agent à un point d'entrée
- `DELETE /api/agents/permissions/:agentId/:entryPointId` - Retirer une permission

### Statistiques (organisateur/admin)
- `GET /api/stats/sales/by-day` - Ventes par jour (global)
- `GET /api/stats/sales/by-day/event/:eventId` - Ventes par jour (événement)
- `GET /api/stats/scans/by-hour` - Scans par heure (global)
- `GET /api/stats/scans/by-hour/event/:eventId` - Scans par heure (événement)
- `GET /api/stats/revenue/by-type` - Revenus par type (global)
- `GET /api/stats/revenue/by-type/event/:eventId` - Revenus par type (événement)
- `GET /api/stats/tickets/status-distribution` - Distribution des statuts (global)
- `GET /api/stats/tickets/status-distribution/event/:eventId` - Distribution (événement)
- `GET /api/stats/event/:eventId/realtime` - Statistiques temps réel

### Administration (admin)
- `GET /api/admin/users` - Lister tous les utilisateurs
- `PATCH /api/admin/users/:id/role` - Modifier le rôle d'un utilisateur
- `GET /api/admin/tickets` - Lister tous les tickets
- `PATCH /api/admin/tickets/:id/status` - Modifier le statut (active/blocked)
- `GET /api/admin/stats` - Statistiques globales

## Technologies

### Backend
- **Runtime**: Node.js 16+
- **Framework**: Express 4.x
- **Langage**: TypeScript 5.x
- **ORM**: Prisma 5.x
- **Base de données**: MySQL 8.0+
- **Authentification**: JWT (jsonwebtoken)
- **Sécurité**: bcryptjs, crypto (HMAC)
- **QR Code**: qrcode
- **Autres**: cors, dotenv, multer (upload images)

### Frontend
- **Framework**: React 18
- **Langage**: TypeScript
- **Routing**: React Router 6
- **HTTP Client**: Axios
- **QR Scanner**: html5-qrcode
- **Graphiques**: Recharts
- **Icônes**: React Icons
- **Styles**: CSS modules

## Sécurité

### QR Codes Dynamiques
- QR codes générés avec signature HMAC (SHA-256)
- Durée de validité: 2 minutes
- Clé secrète côté serveur
- Impossible de falsifier ou réutiliser

### Authentification
- Mots de passe hashés avec bcrypt (10 rounds)
- Tokens JWT avec expiration (30 jours)
- Middleware de protection des routes
- Vérification des rôles pour les actions sensibles

### API
- CORS configuré
- Validation des entrées
- Limite de taille de requête (50MB)
- Gestion des erreurs centralisée

## Rôles et Permissions

### user (Acheteur)
- Acheter des tickets
- Voir ses tickets
- Gérer ses favoris
- Laisser des avis

### organizer (Organisateur)
- Toutes les permissions de `user`
- Créer et gérer ses événements
- Voir les statistiques de ses événements
- Gérer les agents et points d'entrée
- Scanner les tickets

### scanner (Agent)
- Scanner les tickets aux points d'entrée assignés
- Voir l'historique des scans

### admin (Administrateur)
- Toutes les permissions
- Gérer tous les utilisateurs
- Annuler/rembourser des tickets
- Voir toutes les statistiques

## Développement

### Scripts disponibles

**Backend**:
```bash
npm run dev          # Démarre avec ts-node en mode watch
npm run build        # Compile TypeScript
npm start            # Démarre en production
npx prisma studio    # Interface graphique BDD
npx prisma migrate dev # Créer une migration
```

**Frontend**:
```bash
npm start            # Démarre en mode développement
npm run build        # Build de production
npm test             # Lance les tests
```

## Déploiement

### Backend
1. Configurer les variables d'environnement
2. Exécuter les migrations Prisma
3. Compiler TypeScript: `npm run build`
4. Démarrer: `npm start`

### Frontend
1. Build de production: `npm run build`
2. Servir le dossier `build/` avec un serveur statique

## Fonctionnalités à venir

- [ ] Intégration des paiements (Stripe, PayPal)
- [ ] Notifications email
- [x] Export des données (CSV) *(✓ Implémenté)*
- [x] Dashboard analytique *(✓ Implémenté)*
- [ ] Support multi-langues
- [ ] Application mobile (React Native)
- [ ] Intégration avec les réseaux sociaux
- [ ] WebSockets pour les stats en temps réel
- [ ] Système de badges et gamification
- [ ] API publique avec rate limiting

## Troubleshooting

### Erreur de connexion à la base de données
Vérifiez votre `DATABASE_URL` dans le fichier `.env` et assurez-vous que MySQL est démarré.

### Erreur Prisma Client
Exécutez `npx prisma generate` dans le dossier backend.

### Erreur EADDRINUSE
Le port est déjà utilisé. Arrêtez les processus Node.js:
```bash
# Windows PowerShell
Stop-Process -Name "node" -Force
```

### QR codes ne scannent pas
- Vérifiez l'accès à la caméra
- Assurez-vous que le backend est en cours d'exécution
- Vérifiez la console pour les erreurs

## License

MIT

## Auteurs

Équipe de développement Ticketing App

## Support

Pour toute question ou problème:
- Ouvrir une issue sur GitHub
- Contacter l'équipe de développement
- Consulter la documentation Prisma: https://www.prisma.io/docs
