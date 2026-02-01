# Application de Vente de Tickets

Application Web de Vente & Contrôle de Billets (QR Code)

Une application web complète dédiée à la vente, la gestion et le contrôle d’accès aux événements grâce à des billets numériques et un système de scan QR.
L’objectif principal est de réduire fortement les longues files d’attente à l’entrée causées par la vérification manuelle des tickets papier, en proposant un contrôle rapide, fiable et sécurisé via smartphone.

## Fonctionnalités

### Pour les acheteurs:
- 📝 Inscription et connexion
- 🎫 Parcourir et acheter des tickets
- 📱 Voir mes tickets achetés
- 🔐 Authentification sécurisée

### Pour les organisateurs:
- 📅 Créer et gérer des événements
- 📊 Voir les statistiques de vente
- 🔍 Voir les tickets vendus
- 📱 Scanner les tickets avec caméra

## Architecture

### Backend (Node.js + Express + TypeScript)
- **Port**: 5000
- **Base de données**: MongoDB
- **API RESTful** avec authentification JWT
- Génération de codes QR pour les tickets

### Frontend (React + TypeScript)
- **Port**: 3000
- Interface réactive et moderne
- Scan QR en temps réel avec `html5-qrcode`
- Gestion d'état avec React Hooks

## Installation

### Prérequis
- Node.js (v16+)
- MongoDB en local ou Atlas
- Git

### Configuration

1. **Backend**:
```bash
cd backend
npm install
cp .env.example .env
# Éditer .env avec vos paramètres MongoDB et JWT_SECRET
npm run dev
```

2. **Frontend**:
```bash
cd frontend
npm install
npm start
```

L'application sera accessible à `http://localhost:3000`

## Utilisation

### Inscription
1. Cliquez sur "Inscription"
2. Choisissez votre rôle (Acheteur ou Organisateur)
3. Complétez vos informations
4. Connectez-vous

### Acheter des tickets
1. Parcourez les événements disponibles
2. Cliquez sur "Acheter des tickets"
3. Sélectionnez la quantité
4. Confirmez l'achat

### Scanner des tickets (Organisateurs)
1. Allez à la section "Scanner"
2. Autorisez l'accès à la caméra
3. Pointez la caméra vers le code QR du ticket
4. Le ticket sera validé automatiquement

## Structure des dossiers

```
ticketing/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── public/
│   └── package.json
└── README.md
```

## API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/profile` - Profil utilisateur

### Événements
- `GET /api/events` - Lister les événements
- `GET /api/events/:id` - Détails d'un événement
- `POST /api/events` - Créer un événement
- `PUT /api/events/:id` - Modifier un événement
- `DELETE /api/events/:id` - Supprimer un événement

### Tickets
- `POST /api/tickets/buy` - Acheter des tickets
- `GET /api/tickets/my-tickets` - Mes tickets
- `POST /api/tickets/scan` - Scanner un ticket
- `GET /api/tickets/event/:eventId` - Tickets d'un événement

## Technologies

- **Frontend**: React 18, TypeScript, React Router
- **Backend**: Express, TypeScript, Mongoose
- **Base de données**: MongoDB
- **Authentification**: JWT
- **QR Code**: qrcode, html5-qrcode
- **Sécurité**: bcryptjs pour le hachage des mots de passe

## Développement futur

- [ ] Intégration des paiements (Stripe, PayPal)
- [ ] Notifications email
- [ ] Export des données (CSV, PDF)
- [ ] Dashboard analytique
- [ ] Support multi-langues
- [ ] Application mobile
- [ ] Intégration avec les réseaux sociaux

## License

MIT

## Support

Pour toute question ou problème, veuillez contacter l'équipe de développement.
