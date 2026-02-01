import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { hashPassword } from '../models/User';

// Crée un nouvel agent (scanner)
export const createAgent = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone } = req.body;

    // Vérifier si l'email existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Cet email est déjà utilisé' });
    }

    // Hacher le mot de passe
    const hashedPassword = await hashPassword(password);

    // Créer l'agent avec le rôle scanner
    const agent = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || null,
        role: 'scanner',
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatar: true,
        createdAt: true,
      },
    });

    res.status(201).json(agent);
  } catch (error) {
    console.error('Error creating agent:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'agent' });
  }
};

// Liste tous les agents (scanners)
export const listAgents = async (req: Request, res: Response) => {
  try {
    const agents = await prisma.user.findMany({
      where: { role: 'scanner' },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatar: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(agents);
  } catch (error) {
    console.error('Error listing agents:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des agents' });
  }
};

// Crée un point d'entrée pour un événement
export const createEntryPoint = async (req: Request, res: Response) => {
  try {
    const { eventId, name, description } = req.body;
    const userId = (req as any).user.userId;

    // Vérifier que l'utilisateur est l'organisateur de l'événement ou admin
    const event = await prisma.event.findUnique({
      where: { id: parseInt(eventId) },
    });

    if (!event) {
      return res.status(404).json({ error: 'Événement non trouvé' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (event.organizerId !== userId && user?.role !== 'admin') {
      return res.status(403).json({ error: 'Non autorisé' });
    }

    const entryPoint = await (prisma as any).entryPoint.create({
      data: {
        eventId: parseInt(eventId),
        name,
        description,
      },
    });

    res.status(201).json(entryPoint);
  } catch (error) {
    console.error('Error creating entry point:', error);
    res.status(500).json({ error: 'Erreur lors de la création du point d\'entrée' });
  }
};

// Liste les points d'entrée d'un événement
export const listEntryPoints = async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;

    const entryPoints = await (prisma as any).entryPoint.findMany({
      where: { eventId: parseInt(eventId) },
      include: {
        agentPermissions: {
          include: {
            agent: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json(entryPoints);
  } catch (error) {
    console.error('Error listing entry points:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des points d\'entrée' });
  }
};

// Met à jour un point d'entrée
export const updateEntryPoint = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;
    const userId = (req as any).user.userId;

    // Vérifier les permissions
    const entryPoint = await (prisma as any).entryPoint.findUnique({
      where: { id: parseInt(id) },
      include: { event: true },
    });

    if (!entryPoint) {
      return res.status(404).json({ error: 'Point d\'entrée non trouvé' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (entryPoint.event.organizerId !== userId && user?.role !== 'admin') {
      return res.status(403).json({ error: 'Non autorisé' });
    }

    const updated = await (prisma as any).entryPoint.update({
      where: { id: parseInt(id) },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Error updating entry point:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du point d\'entrée' });
  }
};

// Supprime un point d'entrée
export const deleteEntryPoint = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    // Vérifier les permissions
    const entryPoint = await (prisma as any).entryPoint.findUnique({
      where: { id: parseInt(id) },
      include: { event: true },
    });

    if (!entryPoint) {
      return res.status(404).json({ error: 'Point d\'entrée non trouvé' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (entryPoint.event.organizerId !== userId && user?.role !== 'admin') {
      return res.status(403).json({ error: 'Non autorisé' });
    }

    await (prisma as any).entryPoint.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Point d\'entrée supprimé avec succès' });
  } catch (error) {
    console.error('Error deleting entry point:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du point d\'entrée' });
  }
};

// Assigne un agent à un point d'entrée
export const assignAgentToEntryPoint = async (req: Request, res: Response) => {
  try {
    const { agentId, entryPointId } = req.body;
    const userId = (req as any).user.userId;

    // Vérifier que l'agent existe et a le rôle scanner
    const agent = await prisma.user.findUnique({
      where: { id: parseInt(agentId) },
    });

    if (!agent || agent.role !== 'scanner') {
      return res.status(400).json({ error: 'Agent invalide ou n\'a pas le rôle scanner' });
    }

    // Vérifier que le point d'entrée existe
    const entryPoint = await (prisma as any).entryPoint.findUnique({
      where: { id: parseInt(entryPointId) },
      include: { event: true },
    });

    if (!entryPoint) {
      return res.status(404).json({ error: 'Point d\'entrée non trouvé' });
    }

    // Vérifier les permissions
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (entryPoint.event.organizerId !== userId && user?.role !== 'admin') {
      return res.status(403).json({ error: 'Non autorisé' });
    }

    // Créer la permission
    const permission = await (prisma as any).agentPermission.create({
      data: {
        agentId: parseInt(agentId),
        entryPointId: parseInt(entryPointId),
      },
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        entryPoint: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.status(201).json(permission);
  } catch (error: any) {
    console.error('Error assigning agent:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Cet agent est déjà assigné à ce point d\'entrée' });
    }
    res.status(500).json({ error: 'Erreur lors de l\'assignation de l\'agent' });
  }
};

// Retire un agent d'un point d'entrée
export const removeAgentFromEntryPoint = async (req: Request, res: Response) => {
  try {
    const { agentId, entryPointId } = req.params;
    const userId = (req as any).user.userId;

    // Vérifier le point d'entrée et les permissions
    const entryPoint = await (prisma as any).entryPoint.findUnique({
      where: { id: parseInt(entryPointId) },
      include: { event: true },
    });

    if (!entryPoint) {
      return res.status(404).json({ error: 'Point d\'entrée non trouvé' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (entryPoint.event.organizerId !== userId && user?.role !== 'admin') {
      return res.status(403).json({ error: 'Non autorisé' });
    }

    // Supprimer la permission
    await (prisma as any).agentPermission.delete({
      where: {
        agentId_entryPointId: {
          agentId: parseInt(agentId),
          entryPointId: parseInt(entryPointId),
        },
      },
    });

    res.json({ message: 'Agent retiré du point d\'entrée avec succès' });
  } catch (error) {
    console.error('Error removing agent:', error);
    res.status(500).json({ error: 'Erreur lors du retrait de l\'agent' });
  }
};

// Liste les permissions d'un agent
export const getAgentPermissions = async (req: Request, res: Response) => {
  try {
    const { agentId } = req.params;

    const permissions = await (prisma as any).agentPermission.findMany({
      where: { agentId: parseInt(agentId) },
      include: {
        entryPoint: {
          include: {
            event: {
              select: {
                id: true,
                title: true,
                date: true,
                location: true,
              },
            },
          },
        },
      },
    });

    res.json(permissions);
  } catch (error) {
    console.error('Error getting agent permissions:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des permissions' });
  }
};
