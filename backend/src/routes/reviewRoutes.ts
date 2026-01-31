import { Router } from 'express';
import { auth } from '../middleware/auth';
import {
  createReview,
  getEventReviews,
  deleteReview,
} from '../controllers/reviewController';

const router = Router();

// Récupérer les avis d'un événement (public)
router.get('/event/:eventId', getEventReviews);

// Routes protégées par authentification
router.post('/event/:eventId', auth, createReview);
router.delete('/:reviewId', auth, deleteReview);

export default router;
