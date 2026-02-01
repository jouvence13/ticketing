import express from 'express';
import {
  createEvent,
  getEvents,
  getMyEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventStats,
} from '../controllers/eventController';
import { auth, requireRole } from '../middleware/auth';

const router = express.Router();

router.post('/', auth, requireRole('organizer', 'admin'), createEvent);
router.get('/organizer/my-events', auth, requireRole('organizer', 'admin'), getMyEvents);
router.get('/', getEvents);
router.get('/:id', getEventById);
router.get('/:id/stats', auth, requireRole('organizer', 'admin'), getEventStats);
router.put('/:id', auth, requireRole('organizer', 'admin'), updateEvent);
router.delete('/:id', auth, requireRole('organizer', 'admin'), deleteEvent);

export default router;
