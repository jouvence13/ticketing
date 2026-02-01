import express from 'express';
import { register, login, getProfile, requestPasswordReset, resetPassword } from '../controllers/authController';
import { auth } from '../middleware/auth';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/password/forgot', requestPasswordReset);
router.post('/password/reset', resetPassword);
router.get('/profile', auth, getProfile);

export default router;
