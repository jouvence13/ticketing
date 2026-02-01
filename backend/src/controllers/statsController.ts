import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

// Statistiques de ventes par jour (30 derniers jours)
export const getSalesByDay = async (req: Request, res: Response) => {
  try {
    const eventId = req.params.eventId ? parseInt(req.params.eventId) : undefined;
    const daysAgo = 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysAgo);

    const whereClause: any = {
      purchaseDate: {
        gte: startDate,
      },
    };

    if (eventId) {
      whereClause.eventId = eventId;
    }

    const tickets = await prisma.ticket.findMany({
      where: whereClause,
      select: {
        purchaseDate: true,
        price: true,
      },
    });

    // Grouper par jour
    const salesByDay: { [key: string]: { count: number; revenue: number } } = {};

    tickets.forEach((ticket) => {
      const day = new Date(ticket.purchaseDate).toISOString().split('T')[0];
      if (!salesByDay[day]) {
        salesByDay[day] = { count: 0, revenue: 0 };
      }
      salesByDay[day].count += 1;
      salesByDay[day].revenue += ticket.price;
    });

    // Convertir en tableau trié
    const result = Object.entries(salesByDay)
      .map(([date, data]) => ({
        date,
        count: data.count,
        revenue: data.revenue,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return res.json(result);
  } catch (error) {
    console.error('Error fetching sales by day:', error);
    return res.status(500).json({ error: 'Erreur lors de la récupération des statistiques de ventes' });
  }
};

// Statistiques de scans par heure (24 dernières heures)
export const getScansByHour = async (req: Request, res: Response) => {
  try {
    const eventId = req.params.eventId ? parseInt(req.params.eventId) : undefined;
    const hoursAgo = 24;
    const startDate = new Date();
    startDate.setHours(startDate.getHours() - hoursAgo);

    const whereClause: any = {
      scannedAt: {
        gte: startDate,
      },
    };

    if (eventId) {
      whereClause.ticket = {
        eventId: eventId,
      };
    }

    const scans = await (prisma as any).ticketScan.findMany({
      where: whereClause,
      select: {
        scannedAt: true,
        direction: true,
      },
    });

    // Grouper par heure
    const scansByHour: { [key: string]: { entry: number; exit: number } } = {};

    scans.forEach((scan: any) => {
      const hour = new Date(scan.scannedAt).toISOString().slice(0, 13);
      if (!scansByHour[hour]) {
        scansByHour[hour] = { entry: 0, exit: 0 };
      }
      if (scan.direction === 'IN') {
        scansByHour[hour].entry += 1;
      } else {
        scansByHour[hour].exit += 1;
      }
    });

    const result = Object.entries(scansByHour)
      .map(([hour, data]) => ({
        hour,
        entry: data.entry,
        exit: data.exit,
      }))
      .sort((a, b) => a.hour.localeCompare(b.hour));

    return res.json(result);
  } catch (error) {
    console.error('Error fetching scans by hour:', error);
    return res.status(500).json({ error: 'Erreur lors de la récupération des statistiques de scans' });
  }
};

// Statistiques de revenus par type de ticket
export const getRevenueByTicketType = async (req: Request, res: Response) => {
  try {
    const eventId = req.params.eventId ? parseInt(req.params.eventId) : undefined;

    const whereClause: any = {};
    if (eventId) {
      whereClause.eventId = eventId;
    }

    const tickets = await prisma.ticket.findMany({
      where: whereClause,
    } as any);

    const revenueByType: { [key: string]: { count: number; revenue: number } } = {
      Standard: { count: tickets.length, revenue: 0 },
    };
    tickets.forEach((ticket: any) => {
      revenueByType['Standard'].revenue += ticket.price;
    });

    const result = Object.entries(revenueByType).map(([type, data]) => ({
      type,
      count: data.count,
      revenue: data.revenue,
    }));

    return res.json(result);
  } catch (error) {
    console.error('Error fetching revenue by ticket type:', error);
    return res.status(500).json({ error: 'Erreur lors de la récupération des statistiques de revenus' });
  }
};

// Statistiques de statut de tickets
export const getTicketStatusDistribution = async (req: Request, res: Response) => {
  try {
    const eventId = req.params.eventId ? parseInt(req.params.eventId) : undefined;

    const whereClause: any = {};
    if (eventId) {
      whereClause.eventId = eventId;
    }

    const allTickets = await prisma.ticket.findMany({
      where: whereClause,
    } as any);

    const statusCount: { [key: string]: number } = {
      active: 0,
      blocked: 0,
      cancelled: 0,
      refunded: 0,
    };

    allTickets.forEach((ticket: any) => {
      if (statusCount[ticket.status] !== undefined) {
        statusCount[ticket.status]++;
      }
    });

    const result = Object.entries(statusCount).map(([status, count]) => ({
      status,
      count,
    }));

    return res.json(result);
  } catch (error) {
    console.error('Error fetching ticket status distribution:', error);
    return res.status(500).json({ error: 'Erreur lors de la récupération des statistiques de statut' });
  }
};

// Statistiques temps réel pour un événement
export const getEventRealtimeStats = async (req: Request, res: Response) => {
  try {
    const eventId = parseInt(req.params.eventId);

    if (!eventId) {
      return res.status(400).json({ error: 'Event ID requis' });
    }

    const totalTickets = await prisma.ticket.count({
      where: { eventId },
    });

    const scannedTickets = await (prisma as any).ticketScan.count({
      where: {
        ticket: { eventId },
        direction: 'IN',
      },
    });

    const entries = await (prisma as any).ticketScan.count({
      where: {
        ticket: { eventId },
        direction: 'IN',
      },
    });

    const exits = await (prisma as any).ticketScan.count({
      where: {
        ticket: { eventId },
        direction: 'OUT',
      },
    });

    const currentAttendance = entries - exits;

    const ticketsData = await prisma.ticket.aggregate({
      where: { eventId },
      _sum: {
        price: true,
      },
    });

    const totalRevenue = ticketsData._sum.price || 0;

    const allTickets = await prisma.ticket.findMany({
      where: { eventId },
    } as any);

    const statusCount: { [key: string]: number } = {
      active: 0,
      blocked: 0,
      cancelled: 0,
      refunded: 0,
    };

    allTickets.forEach((ticket: any) => {
      if (statusCount[ticket.status] !== undefined) {
        statusCount[ticket.status]++;
      }
    });

    const statusDistribution = Object.entries(statusCount).map(([status, count]) => ({
      status,
      count,
    }));

    const oneHourAgo = new Date();
    oneHourAgo.setHours(oneHourAgo.getHours() - 1);

    const recentScans = await (prisma as any).ticketScan.count({
      where: {
        ticket: { eventId },
        scannedAt: {
          gte: oneHourAgo,
        },
      },
    });

    return res.json({
      totalTickets,
      scannedTickets,
      currentAttendance,
      totalRevenue,
      statusDistribution,
      recentScans,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching realtime stats:', error);
    return res.status(500).json({ error: 'Erreur lors de la récupération des statistiques temps réel' });
  }
};
