export interface ITicket {
  id: number;
  ticketNumber: string;
  eventId: number;
  buyerId: number;
  qrCode: string;
  isScanned: boolean;
  scannedAt?: Date;
  scannedById?: number;
  price: number;
  purchaseDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

