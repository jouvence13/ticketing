import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

// Ajouter un événement aux favoris
export const addFavorite = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const eventId = parseInt(req.params.eventId);

    // Vérifier que l'événement existe
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      return res.status(404).json({ error: 'Événement non trouvé' });
    }

    // Vérifier si le favori existe déjà
    const existingFavorite = await prisma.favorite.findUnique({
      where: { 
        eventId_userId: { userId, eventId } 
      },
    });

    if (existingFavorite) {
      return res.status(400).json({ error: 'Cet événement est déjà en favoris' });
    }

    // Créer le favori
    const favorite = await prisma.favorite.create({
      data: { userId, eventId },
    });

    res.json(favorite);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de l\'ajout aux favoris' });
  }
};

// Supprimer des favoris
export const removeFavorite = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const eventId = parseInt(req.params.eventId);

    await prisma.favorite.deleteMany({
      where: { userId, eventId },
    });

    res.json({ message: 'Supprimé des favoris' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
};

// Récupérer les favoris de l'utilisateur
export const getUserFavorites = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const favorites = await prisma.event.findMany({
      where: { favorites: { some: { userId } } },
      include: {
        organizer: {
          select: { id: true, name: true, email: true },
        },
        favorites: {
          where: { userId },
        },
        reviews: {
          select: { id: true, rating: true, comment: true, user: { select: { name: true } } },
        },
      },
    });

    res.json(favorites);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des favoris' });
  }
};

// Vérifier si un événement est en favori
export const isFavorite = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const eventId = parseInt(req.params.eventId);

    const favorite = await prisma.favorite.findUnique({
      where: { 
        eventId_userId: { userId, eventId } 
      },
    });

    res.json({ isFavorite: !!favorite });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la vérification' });
  }
};
