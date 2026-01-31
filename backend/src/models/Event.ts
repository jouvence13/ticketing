export interface IEvent {
  id: number;
  title: string;
  description: string;
  date: Date;
  location: string;
  organizerId: number;
  image?: string;
  totalTickets: number;
  ticketsSold: number;
  price: number;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

