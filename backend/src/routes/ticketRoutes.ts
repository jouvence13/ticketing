import express from 'express';
import {
  buyTicket,
  getUserTickets,
  scanTicket,
  getEventTickets,
} from '../controllers/ticketController';
import { auth, requireRole } from '../middleware/auth';

const router = express.Router();

router.post('/buy', auth, buyTicket);
router.get('/my-tickets', auth, getUserTickets);
router.post('/scan', auth, requireRole('organizer', 'admin'), scanTicket);
router.get('/event/:eventId', auth, getEventTickets);

export default router;
