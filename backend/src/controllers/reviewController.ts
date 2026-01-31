import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

// Créer un avis
export const createReview = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const eventId = parseInt(req.params.eventId);
    const { rating, comment } = req.body;

    // Validation
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'La note doit être entre 1 et 5' });
    }

    // Vérifier que l'événement existe
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      return res.status(404).json({ error: 'Événement non trouvé' });
    }

    // Vérifier si l'utilisateur a déjà un avis
    const existingReview = await prisma.review.findFirst({
      where: { userId, eventId },
    });

    if (existingReview) {
      // Mettre à jour l'avis existant
      const updatedReview = await prisma.review.update({
        where: { id: existingReview.id },
        data: { rating, comment: comment || null },
        include: { user: { select: { name: true } } },
      });
      return res.json(updatedReview);
    }

    // Créer un nouvel avis
    const review = await prisma.review.create({
      data: {
        userId,
        eventId,
        rating,
        comment: comment || null,
      },
      include: {
        user: { select: { name: true } },
      },
    });

    // Recalculer la note moyenne et le nombre d'avis
    const reviews = await prisma.review.findMany({
      where: { eventId },
      select: { rating: true },
    });

    const avgRating = reviews.length > 0
      ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length
      : 0;

    await prisma.event.update({
      where: { id: eventId },
      data: {
        rating: parseFloat(avgRating.toFixed(2)),
        reviewCount: reviews.length,
      },
    });

    res.status(201).json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'avis' });
  }
};

// Récupérer les avis d'un événement
export const getEventReviews = async (req: Request, res: Response) => {
  try {
    const eventId = parseInt(req.params.eventId);

    const reviews = await prisma.review.findMany({
      where: { eventId },
      include: {
        user: {
          select: { name: true, avatar: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des avis' });
  }
};

// Supprimer un avis
export const deleteReview = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const reviewId = parseInt(req.params.reviewId);

    // Vérifier que c'est l'avis de l'utilisateur
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) {
      return res.status(404).json({ error: 'Avis non trouvé' });
    }

    if (review.userId !== userId) {
      return res.status(403).json({ error: 'Vous ne pouvez pas supprimer cet avis' });
    }

    const eventId = review.eventId;

    await prisma.review.delete({
      where: { id: reviewId },
    });

    // Recalculer la note moyenne et le nombre d'avis
    const reviews = await prisma.review.findMany({
      where: { eventId },
      select: { rating: true },
    });

    const avgRating = reviews.length > 0
      ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length
      : 0;

    await prisma.event.update({
      where: { id: eventId },
      data: {
        rating: parseFloat(avgRating.toFixed(2)),
        reviewCount: reviews.length,
      },
    });

    res.json({ message: 'Avis supprimé' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'avis' });
  }
};
