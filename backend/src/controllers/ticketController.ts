import { Request, Response } from 'express';
import QRCode from 'qrcode';
import { prisma } from '../utils/prisma';

export const buyTicket = async (req: Request, res: Response) => {
  try {
    const { eventId, quantity } = req.body;
    const buyerId = (req as any).user.id;

    const event = await prisma.event.findUnique({
      where: { id: parseInt(eventId) },
    });

    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    if (event.ticketsSold + quantity > event.totalTickets) {
      return res.status(400).json({ message: 'Pas assez de tickets disponibles' });
    }

    // Créer les tickets
    const tickets = [];
    for (let i = 0; i < quantity; i++) {
      const ticketNumber = `TICKET-${eventId}-${Date.now()}-${i}`;
      const qrCode = await QRCode.toDataURL(ticketNumber);

      const ticket = await prisma.ticket.create({
        data: {
          ticketNumber,
          eventId: parseInt(eventId),
          buyerId,
          qrCode,
          price: event.price,
        },
        include: {
          event: true,
          buyer: {
            select: { id: true, name: true, email: true },
          },
        },
      });
      tickets.push(ticket);
    }

    // Mettre à jour le nombre de tickets vendus
    await prisma.event.update({
      where: { id: parseInt(eventId) },
      data: { ticketsSold: event.ticketsSold + quantity },
    });

    res.status(201).json({
      message: 'Tickets achetés avec succès',
      tickets,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const getUserTickets = async (req: Request, res: Response) => {
  try {
    const buyerId = (req as any).user.id;

    const tickets = await prisma.ticket.findMany({
      where: { buyerId },
      include: {
        event: {
          select: { id: true, title: true, date: true, location: true },
        },
        buyer: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { purchaseDate: 'desc' },
    });

    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const scanTicket = async (req: Request, res: Response) => {
  try {
    const { ticketNumber } = req.body;
    const scannerId = (req as any).user.id;

    const ticket = await prisma.ticket.findUnique({
      where: { ticketNumber },
      include: {
        event: true,
        buyer: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket non trouvé' });
    }

    if (ticket.isScanned) {
      return res.status(400).json({ message: 'Ticket déjà scanné' });
    }

    // Mettre à jour le ticket
    const updatedTicket = await prisma.ticket.update({
      where: { id: ticket.id },
      data: {
        isScanned: true,
        scannedAt: new Date(),
        scannedById: scannerId,
      },
      include: {
        event: true,
        buyer: {
          select: { id: true, name: true, email: true },
        },
        scannedBy: {
          select: { id: true, name: true },
        },
      },
    });

    res.json({
      message: 'Ticket scanné avec succès',
      ticket: updatedTicket,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const getEventTickets = async (req: Request, res: Response) => {
  try {
    const organizerId = (req as any).user.id;
    const eventId = parseInt(req.params.eventId);

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    if (event.organizerId !== organizerId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    const tickets = await prisma.ticket.findMany({
      where: { eventId },
      include: {
        buyer: {
          select: { id: true, name: true, email: true, phone: true },
        },
        scannedBy: {
          select: { id: true, name: true },
        },
      },
      orderBy: { purchaseDate: 'desc' },
    });

    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};
