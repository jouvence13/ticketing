import { Request, Response } from 'express';
import QRCode from 'qrcode';
import crypto from 'crypto';
import { prisma } from '../utils/prisma';

const QR_TOKEN_TTL_MS = 2 * 60 * 1000;
const QR_SECRET = process.env.QR_SECRET || process.env.JWT_SECRET || 'secret';

const generateQrPayload = (ticketNumber: string) => {
  const timestamp = Date.now();
  const data = `${ticketNumber}.${timestamp}`;
  const signature = crypto.createHmac('sha256', QR_SECRET).update(data).digest('hex');
  return `${ticketNumber}.${timestamp}.${signature}`;
};

const parseQrPayload = (payload: string) => {
  const parts = payload.split('.');
  if (parts.length !== 3) {
    return { ticketNumber: payload, isDynamic: false };
  }

  const [ticketNumber, timestampStr, signature] = parts;
  const timestamp = Number(timestampStr);
  if (!timestamp || Math.abs(Date.now() - timestamp) > QR_TOKEN_TTL_MS) {
    throw new Error('QR expiré');
  }

  const data = `${ticketNumber}.${timestamp}`;
  const expectedSignature = crypto.createHmac('sha256', QR_SECRET).update(data).digest('hex');
  if (expectedSignature !== signature) {
    throw new Error('QR invalide');
  }

  return { ticketNumber, isDynamic: true };
};

export const buyTicket = async (req: Request, res: Response) => {
  try {
    const { eventId, quantity, ticketTypeId } = req.body;
    const buyerId = (req as any).user.id;

    const event = await prisma.event.findUnique({
      where: { id: parseInt(eventId) },
    });

    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    let ticketType = null;
    if (ticketTypeId) {
      ticketType = await prisma.ticketType.findUnique({
        where: { id: parseInt(ticketTypeId) },
      });

      if (!ticketType || ticketType.eventId !== event.id) {
        return res.status(400).json({ message: 'Type de ticket invalide' });
      }

      if (ticketType.ticketsSold + quantity > ticketType.totalTickets) {
        return res.status(400).json({ message: 'Pas assez de tickets disponibles pour ce type' });
      }
    } else if (event.ticketsSold + quantity > event.totalTickets) {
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
          ticketTypeId: ticketType ? ticketType.id : null,
          buyerId,
          qrCode,
          price: ticketType ? ticketType.price : event.price,
        },
        include: {
          event: true,
          ticketType: true,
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

    if (ticketType) {
      await prisma.ticketType.update({
        where: { id: ticketType.id },
        data: { ticketsSold: ticketType.ticketsSold + quantity },
      });
    }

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
        ticketType: {
          select: { id: true, name: true, entryPolicy: true, maxEntries: true },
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
    const { ticketNumber, direction, entryPointId } = req.body;
    const scannerId = (req as any).user.id;

    // Vérifier les permissions de l'agent si un point d'entrée est spécifié
    if (entryPointId) {
      const permission = await prisma.agentPermission.findUnique({
        where: {
          agentId_entryPointId: {
            agentId: scannerId,
            entryPointId: parseInt(entryPointId),
          },
        },
      });

      if (!permission) {
        const user = await prisma.user.findUnique({ where: { id: scannerId } });
        if (user?.role !== 'admin' && user?.role !== 'organizer') {
          return res.status(403).json({ message: 'Vous n\'avez pas accès à ce point d\'entrée' });
        }
      }
    }

    let parsedTicketNumber = ticketNumber;
    try {
      const parsed = parseQrPayload(ticketNumber);
      parsedTicketNumber = parsed.ticketNumber;
    } catch (err: any) {
      return res.status(400).json({ message: err.message || 'QR invalide' });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { ticketNumber: parsedTicketNumber },
      include: {
        event: true,
        ticketType: true,
        buyer: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket non trouvé' });
    }

    if (ticket.status === 'blocked') {
      return res.status(403).json({ message: 'Ticket bloqué' });
    }

    if (ticket.status === 'cancelled') {
      return res.status(403).json({ message: 'Ticket annulé' });
    }

    if (ticket.status === 'refunded') {
      return res.status(403).json({ message: 'Ticket remboursé' });
    }

    const now = new Date();
    const validFrom = ticket.ticketType?.validFrom || ticket.event.date;
    const validTo = ticket.ticketType?.validTo || ticket.event.date;

    if (validFrom && now < validFrom) {
      return res.status(400).json({ message: 'Ticket non valide pour cette date' });
    }

    if (validTo && now > validTo) {
      return res.status(400).json({ message: 'Ticket expiré' });
    }

    const entryPolicy = ticket.ticketType?.entryPolicy || 'single';
    const maxEntries = ticket.ticketType?.maxEntries || 1;

    if (entryPolicy === 'single' && ticket.entryCount >= 1) {
      return res.status(400).json({ message: 'Ticket déjà utilisé' });
    }

    if (entryPolicy === 'per_day' && ticket.lastScannedAt) {
      const last = new Date(ticket.lastScannedAt);
      const sameDay = last.toDateString() === now.toDateString();
      if (sameDay) {
        return res.status(400).json({ message: 'Ticket déjà utilisé aujourd\'hui' });
      }
    }

    if (entryPolicy !== 'single' && ticket.entryCount >= maxEntries) {
      return res.status(400).json({ message: 'Nombre d\'entrées maximum atteint' });
    }

    // Mettre à jour le ticket
    const updatedTicket = await prisma.ticket.update({
      where: { id: ticket.id },
      data: {
        entryCount: ticket.entryCount + 1,
        lastScannedAt: now,
        isScanned: entryPolicy === 'single' || ticket.entryCount + 1 >= maxEntries,
        scannedAt: entryPolicy === 'single' ? now : ticket.scannedAt,
        scannedById: scannerId,
      },
      include: {
        event: true,
        ticketType: true,
        buyer: {
          select: { id: true, name: true, email: true },
        },
        scannedBy: {
          select: { id: true, name: true },
        },
      },
    });

    await prisma.ticketScan.create({
      data: {
        ticketId: ticket.id,
        scannedById: scannerId,
        direction: direction === 'OUT' ? 'OUT' : 'IN',
        entryPointId: entryPointId ? parseInt(entryPointId) : null,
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
        ticketType: true,
        buyer: {
          select: { id: true, name: true, email: true, phone: true },
        },
        scannedBy: {
          select: { id: true, name: true },
        },
        scans: {
          include: {
            scannedBy: { select: { id: true, name: true } },
          },
          orderBy: { scannedAt: 'desc' },
        },
      },
      orderBy: { purchaseDate: 'desc' },
    });

    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const exportEventTickets = async (req: Request, res: Response) => {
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
        buyer: { select: { name: true, email: true, phone: true } },
        ticketType: { select: { name: true } },
      },
      orderBy: { purchaseDate: 'desc' },
    });

    const headers = [
      'ticketNumber',
      'buyerName',
      'buyerEmail',
      'buyerPhone',
      'ticketType',
      'price',
      'purchaseDate',
      'isScanned',
      'entryCount',
    ];

    const rows = tickets.map((ticket) => [
      ticket.ticketNumber,
      ticket.buyer?.name || '',
      ticket.buyer?.email || '',
      ticket.buyer?.phone || '',
      ticket.ticketType?.name || '',
      ticket.price.toString(),
      ticket.purchaseDate.toISOString(),
      ticket.isScanned ? 'yes' : 'no',
      ticket.entryCount.toString(),
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="event-${eventId}-tickets.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const getDynamicQr = async (req: Request, res: Response) => {
  try {
    const buyerId = (req as any).user.id;
    const ticketId = parseInt(req.params.ticketId);

    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: { buyer: { select: { id: true } } },
    });

    if (!ticket || ticket.buyerId !== buyerId) {
      return res.status(404).json({ message: 'Ticket non trouvé' });
    }

    const qrPayload = generateQrPayload(ticket.ticketNumber);
    const qrCode = await QRCode.toDataURL(qrPayload);

    res.json({ qrCode, expiresInMs: QR_TOKEN_TTL_MS });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

// Annuler un ticket (admin/organizer)
export const cancelTicket = async (req: Request, res: Response) => {
  try {
    const { ticketId } = req.params;
    const { reason } = req.body;
    const userId = (req as any).user.id;

    const ticket = await prisma.ticket.findUnique({
      where: { id: parseInt(ticketId) },
      include: { event: true },
    });

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket non trouvé' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (user?.role !== 'admin' && ticket.event.organizerId !== userId) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    if (ticket.status === 'cancelled' || ticket.status === 'refunded') {
      return res.status(400).json({ message: 'Ticket déjà annulé ou remboursé' });
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id: parseInt(ticketId) },
      data: {
        status: 'cancelled',
        cancelledAt: new Date(),
        cancellationReason: reason,
      },
      include: {
        event: true,
        buyer: { select: { id: true, name: true, email: true } },
        ticketType: true,
      },
    });

    res.json({
      message: 'Ticket annulé avec succès',
      ticket: updatedTicket,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

// Rembourser un ticket (admin/organizer)
export const refundTicket = async (req: Request, res: Response) => {
  try {
    const { ticketId } = req.params;
    const { amount } = req.body;
    const userId = (req as any).user.id;

    const ticket = await prisma.ticket.findUnique({
      where: { id: parseInt(ticketId) },
      include: { event: true },
    });

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket non trouvé' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (user?.role !== 'admin' && ticket.event.organizerId !== userId) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    if (ticket.status === 'refunded') {
      return res.status(400).json({ message: 'Ticket déjà remboursé' });
    }

    const refundAmount = amount || ticket.price;

    const updatedTicket = await prisma.ticket.update({
      where: { id: parseInt(ticketId) },
      data: {
        status: 'refunded',
        refundedAt: new Date(),
        refundAmount,
        cancelledAt: ticket.cancelledAt || new Date(),
        cancellationReason: ticket.cancellationReason || 'Remboursement',
      },
      include: {
        event: true,
        buyer: { select: { id: true, name: true, email: true } },
        ticketType: true,
      },
    });

    res.json({
      message: 'Ticket remboursé avec succès',
      ticket: updatedTicket,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};
