import express from 'express';
import { auth, requireRole } from '../middleware/auth';
import { listUsers, updateUserRole, listTickets, updateTicketStatus, getAdminStats } from '../controllers/adminController';

const router = express.Router();

router.get('/users', auth, requireRole('admin'), listUsers);
router.patch('/users/:id/role', auth, requireRole('admin'), updateUserRole);
router.get('/tickets', auth, requireRole('admin'), listTickets);
router.patch('/tickets/:id/status', auth, requireRole('admin'), updateTicketStatus);
router.get('/stats', auth, requireRole('admin'), getAdminStats);

export default router;
