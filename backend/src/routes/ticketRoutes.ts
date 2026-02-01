import express from 'express';
import {
  buyTicket,
  getUserTickets,
  scanTicket,
  getEventTickets,
  getDynamicQr,
  exportEventTickets,
  cancelTicket,
  refundTicket,
} from '../controllers/ticketController';
import { auth, requireRole } from '../middleware/auth';

const router = express.Router();

router.post('/buy', auth, buyTicket);
router.get('/my-tickets', auth, getUserTickets);
router.get('/qr/:ticketId', auth, getDynamicQr);
router.post('/scan', auth, requireRole('organizer', 'admin', 'scanner'), scanTicket);
router.get('/event/:eventId', auth, getEventTickets);
router.get('/event/:eventId/export', auth, exportEventTickets);
router.post('/:ticketId/cancel', auth, requireRole('organizer', 'admin'), cancelTicket);
router.post('/:ticketId/refund', auth, requireRole('organizer', 'admin'), refundTicket);

export default router;
