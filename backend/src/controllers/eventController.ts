import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export const createEvent = async (req: Request, res: Response) => {
  try {
    const { title, description, date, location, totalTickets, price, image } = req.body;
    const organizerId = (req as any).user.id;

    const event = await prisma.event.create({
      data: {
        title,
        description,
        date: new Date(date),
        location,
        organizerId,
        totalTickets,
        price,
        image: image || null,
        status: 'draft',
      },
      include: {
        organizer: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    res.status(201).json({ message: 'Événement créé', event });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const getEvents = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    
    const events = await prisma.event.findMany({
      where: { status: 'published' },
      include: {
        organizer: {
          select: { id: true, name: true, email: true },
        },
        reviews: {
          select: { id: true, rating: true, comment: true, user: { select: { name: true } } },
        },
        favorites: userId ? {
          where: { userId },
        } : false,
      },
      orderBy: { date: 'asc' },
    });
    
    // Ajouter isFavorite pour chaque événement
    const eventsWithFavorite = events.map(event => ({
      ...event,
      isFavorite: userId ? (event.favorites as any)?.length > 0 : false,
      favorites: undefined,
    }));
    
    res.json(eventsWithFavorite);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const getMyEvents = async (req: Request, res: Response) => {
  try {
    const organizerId = (req as any).user.id;
    const events = await prisma.event.findMany({
      where: { organizerId },
      include: {
        organizer: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const getEventById = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    
    const event = await prisma.event.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        organizer: {
          select: { id: true, name: true, email: true },
        },
        reviews: {
          select: { id: true, rating: true, comment: true, user: { select: { name: true, avatar: true } }, createdAt: true },
          orderBy: { createdAt: 'desc' },
        },
        favorites: userId ? {
          where: { userId },
        } : false,
      },
    });

    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    // Ajouter isFavorite
    const eventWithFavorite = {
      ...event,
      isFavorite: userId ? (event.favorites as any)?.length > 0 : false,
      favorites: undefined,
    };

    res.json(eventWithFavorite);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  try {
    const eventId = parseInt(req.params.id);
    const organizerId = (req as any).user.id;

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    if (event.organizerId !== organizerId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: req.body,
      include: {
        organizer: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    res.json({ message: 'Événement mis à jour', event: updatedEvent });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const eventId = parseInt(req.params.id);
    const organizerId = (req as any).user.id;

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    if (event.organizerId !== organizerId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    await prisma.event.delete({
      where: { id: eventId },
    });

    res.json({ message: 'Événement supprimé' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

