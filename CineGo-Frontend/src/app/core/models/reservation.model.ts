export type ReservationStatus = 'CONFIRMED' | 'CANCELLED';

export interface Reservation {
  id: number;
  ticketNumber: string;
  seatNumber: number;
  status: ReservationStatus;
  createdAt: string;
  seanceId?: number;
  filmTitle?: string;
  posterUrl?: string;
  filmDuration?: number;
  dateProjection?: string;
  heureDebut?: string;
  heureFin?: string;
  salleNumero?: number;
  username?: string;
  userEmail?: string;
}

export interface ReservationRequest {
  seanceId: number;
  seatNumber: number;
}
