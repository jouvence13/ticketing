import express from 'express';
import {
  createAgent,
  listAgents,
  createEntryPoint,
  listEntryPoints,
  updateEntryPoint,
  deleteEntryPoint,
  assignAgentToEntryPoint,
  removeAgentFromEntryPoint,
  getAgentPermissions,
} from '../controllers/agentController';
import { auth } from '../middleware/auth';

const router = express.Router();

// Toutes les routes nécessitent l'authentification
router.use(auth);

// Routes des agents
router.post('/agents', createAgent);
router.get('/agents', listAgents);
router.get('/agents/:agentId/permissions', getAgentPermissions);

// Routes des points d'entrée
router.post('/entry-points', createEntryPoint);
router.get('/entry-points/event/:eventId', listEntryPoints);
router.put('/entry-points/:id', updateEntryPoint);
router.delete('/entry-points/:id', deleteEntryPoint);

// Routes des permissions
router.post('/permissions', assignAgentToEntryPoint);
router.delete('/permissions/:agentId/:entryPointId', removeAgentFromEntryPoint);

export default router;
