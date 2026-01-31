# Configuration Prisma + MySQL

Ce guide explique comment configurer et utiliser Prisma avec MySQL pour le projet de ticketing.

## Installation

### 1. Installer les dépendances Prisma

```bash
npm install @prisma/client
npm install -D prisma
```

### 2. Initialiser Prisma

```bash
npx prisma init
```

Cela crée:
- Un dossier `prisma/` avec le fichier `schema.prisma`
- Un fichier `.env` avec la variable `DATABASE_URL`

## Configuration MySQL

### 1. Mettre à jour le fichier `.env`

Modifiez le fichier `.env` avec vos identifiants MySQL:

```env
DATABASE_URL="mysql://utilisateur:motdepasse@localhost:3306/nom_base_de_donnees"
```

**Exemple:**
```env
DATABASE_URL="mysql://root:password@localhost:3306/ticketing"
```

### Variables disponibles:
- `DB_HOST` - Adresse du serveur MySQL (default: localhost)
- `DB_PORT` - Port MySQL (default: 3306)
- `DB_USER` - Utilisateur MySQL (default: root)
- `DB_PASSWORD` - Mot de passe MySQL
- `DB_NAME` - Nom de la base de données

## Commandes Prisma

### Créer la base de données et tables

```bash
npm run prisma:migrate
```

Cette commande:
1. Crée la base de données si elle n'existe pas
2. Crée les tables selon le schema
3. Sauvegarde la migration

### Visualiser les données avec Prisma Studio

```bash
npm run prisma:studio
```

Ouvre une interface web (http://localhost:5555) pour visualiser et gérer les données.

### Générer le client Prisma

```bash
npm run prisma:generate
```

Génère les types TypeScript basés sur le schema.

## Structure du Schema

Le fichier `prisma/schema.prisma` définit:

### Tables principales:
1. **users** - Utilisateurs (acheteurs, organisateurs)
2. **events** - Événements
3. **tickets** - Tickets

### Relations:
- Un utilisateur peut créer plusieurs événements
- Un événement a plusieurs tickets
- Un ticket appartient à un acheteur et un événement
- Un ticket peut être scanné par un utilisateur (organisateur)

## Exemple d'utilisation dans le code

### Créer un utilisateur

```typescript
import { prisma } from './utils/prisma';

const user = await prisma.user.create({
  data: {
    name: 'Jean Dupont',
    email: 'jean@example.com',
    password: 'hashed_password',
    role: 'user',
  },
});
```

### Récupérer les événements

```typescript
const events = await prisma.event.findMany({
  where: { status: 'published' },
  include: { organizer: true },
  orderBy: { date: 'asc' },
});
```

### Créer un ticket avec QR Code

```typescript
import QRCode from 'qrcode';

const qrCode = await QRCode.toDataURL(ticketNumber);

const ticket = await prisma.ticket.create({
  data: {
    ticketNumber,
    eventId,
    buyerId,
    qrCode,
    price: event.price,
  },
});
```

## Troubleshooting

### Erreur: "Access denied for user"
Vérifiez vos identifiants MySQL dans le fichier `.env`.

### Erreur: "Can't connect to MySQL server"
- Assurez-vous que MySQL est en cours d'exécution
- Vérifiez le host et le port (default: localhost:3306)

### Erreur: "Unknown database"
La base de données n'existe pas. Prisma la créera lors de la première migration.

### Réinitialiser la base de données

```bash
# Supprimer et recréer la base
npx prisma migrate reset
```

## Informations supplémentaires

- [Documentation Prisma](https://www.prisma.io/docs/)
- [Prisma MySQL](https://www.prisma.io/docs/concepts/database-connectors/mysql)
- [Prisma Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)
