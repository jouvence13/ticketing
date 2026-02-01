import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export const listUsers = async (_req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const updateUserRole = async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    const { role } = req.body;

    if (!['user', 'organizer', 'admin', 'scanner'].includes(role)) {
      return res.status(400).json({ message: 'Rôle invalide' });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });

    res.json({ message: 'Rôle mis à jour', user });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const listTickets = async (_req: Request, res: Response) => {
  try {
    const tickets = await prisma.ticket.findMany({
      include: {
        event: { select: { id: true, title: true } },
        buyer: { select: { id: true, name: true, email: true } },
      },
      orderBy: { purchaseDate: 'desc' },
    });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const updateTicketStatus = async (req: Request, res: Response) => {
  try {
    const ticketId = parseInt(req.params.id);
    const { status } = req.body;

    if (!['active', 'blocked'].includes(status)) {
      return res.status(400).json({ message: 'Statut invalide' });
    }

    const ticket = await prisma.ticket.update({
      where: { id: ticketId },
      data: { status } as any,
    });

    res.json({ message: 'Statut du ticket mis à jour', ticket });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};

export const getAdminStats = async (_req: Request, res: Response) => {
  try {
    const [
      totalUsers,
      totalOrganizers,
      totalAdmins,
      totalScanners,
      totalEvents,
      totalTickets,
      revenueAgg,
      scansCount,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'user' } }),
      prisma.user.count({ where: { role: 'organizer' } }),
      prisma.user.count({ where: { role: 'admin' } }),
      prisma.user.count({ where: { role: 'scanner' } }),
      prisma.event.count(),
      prisma.ticket.count(),
      prisma.ticket.aggregate({ _sum: { price: true } }),
      prisma.ticket.count(),
    ]);

    res.json({
      totalUsers,
      totalOrganizers,
      totalAdmins,
      totalScanners,
      totalEvents,
      totalTickets,
      revenue: revenueAgg._sum.price || 0,
      scansCount,
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
};
