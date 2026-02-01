import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export const createEvent = async (req: Request, res: Response) => {
  try {
    const { title, description, date, location, totalTickets, price, image, ticketTypes } = req.body;
    const organizerId = (req as any).user.id;

    const normalizedTicketTypes = Array.isArray(ticketTypes)
      ? ticketTypes.filter((t) => t && t.name && t.totalTickets)
      : [];

    const totalTicketsFromTypes = normalizedTicketTypes.length
      ? normalizedTicketTypes.reduce((sum, t) => sum + Number(t.totalTickets || 0), 0)
      : Number(totalTickets || 0);

    const minPriceFromTypes = normalizedTicketTypes.length
      ? Math.min(...normalizedTicketTypes.map((t) => Number(t.price || 0)))
      : Number(price || 0);

    const event = await prisma.event.create({
      data: {
        title,
        description,
        date: new Date(date),
        location,
        organizerId,
        totalTickets: totalTicketsFromTypes,
        price: minPriceFromTypes,
        image: image || null,
        status: 'draft',
        ticketTypes: normalizedTicketTypes.length
          ? {
              create: normalizedTicketTypes.map((t) => ({
                name: t.name,
                price: Number(t.price),
                totalTickets: Number(t.totalTickets),
                entryPolicy: t.entryPolicy || 'single',
                maxEntries: Number(t.maxEntries || 1),
                validFrom: t.validFrom ? new Date(t.validFrom) : null,
                validTo: t.validTo ? new Date(t.validTo) : null,
              })),
            }
          : undefined,
      },
      include: {
        organizer: {
          select: { id: true, name: true, email: true },
        },
        ticketTypes: true,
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
        ticketTypes: {
          select: {
            id: true,
            name: true,
            price: true,
            totalTickets: true,
            ticketsSold: true,
            entryPolicy: true,
            maxEntries: true,
            validFrom: true,
            validTo: true,
          },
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
        ticketTypes: {
          select: {
            id: true,
            name: true,
            price: true,
            totalTickets: true,
            ticketsSold: true,
            entryPolicy: true,
            maxEntries: true,
            validFrom: true,
            validTo: true,
          },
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

export const getEventStats = async (req: Request, res: Response) => {
  try {
    const organizerId = (req as any).user.id;
    const eventId = parseInt(req.params.id);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    if (event.organizerId !== organizerId && (req as any).user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    const ticketsSold = await prisma.ticket.count({ where: { eventId } });
    const revenueAgg = await prisma.ticket.aggregate({
      where: { eventId },
      _sum: { price: true },
    });

    const scansIn = await prisma.ticketScan.count({
      where: { ticket: { eventId }, direction: 'IN' },
    });
    const scansOut = await prisma.ticketScan.count({
      where: { ticket: { eventId }, direction: 'OUT' },
    });

    const lastScans = await prisma.ticketScan.findMany({
      where: { ticket: { eventId } },
      include: {
        ticket: { select: { ticketNumber: true } },
        scannedBy: { select: { id: true, name: true } },
      },
      orderBy: { scannedAt: 'desc' },
      take: 10,
    });

    res.json({
      eventId,
      totalTickets: event.totalTickets,
      ticketsSold,
      availableTickets: Math.max(event.totalTickets - ticketsSold, 0),
      revenue: revenueAgg._sum.price || 0,
      scansIn,
      scansOut,
      lastScans,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

