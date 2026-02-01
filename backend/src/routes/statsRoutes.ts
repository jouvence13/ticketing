import { Router } from 'express';
import { auth } from '../middleware/auth';
import {
  getSalesByDay,
  getScansByHour,
  getRevenueByTicketType,
  getTicketStatusDistribution,
  getEventRealtimeStats,
} from '../controllers/statsController';

const router = Router();

// Toutes les routes nécessitent l'authentification
router.use(auth);

// Routes pour statistiques globales ou par événement
router.get('/sales/by-day', getSalesByDay);
router.get('/sales/by-day/event/:eventId', getSalesByDay);
router.get('/scans/by-hour', getScansByHour);
router.get('/scans/by-hour/event/:eventId', getScansByHour);
router.get('/revenue/by-type', getRevenueByTicketType);
router.get('/revenue/by-type/event/:eventId', getRevenueByTicketType);
router.get('/tickets/status-distribution', getTicketStatusDistribution);
router.get('/tickets/status-distribution/event/:eventId', getTicketStatusDistribution);
router.get('/event/:eventId/realtime', getEventRealtimeStats);

export default router;
