import { Router } from 'express';
import { auth } from '../middleware/auth';
import {
  addFavorite,
  removeFavorite,
  getUserFavorites,
  isFavorite,
} from '../controllers/favoriteController';

const router = Router();

// Routes protégées par authentification
router.post('/:eventId', auth, addFavorite);
router.delete('/:eventId', auth, removeFavorite);
router.get('/', auth, getUserFavorites);
router.get('/:eventId', auth, isFavorite);

export default router;
