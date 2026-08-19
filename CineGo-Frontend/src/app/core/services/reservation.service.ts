import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, map } from 'rxjs';
import { Reservation } from '../models/reservation.model';
import { AuthService } from './auth.service';
import { SeanceService } from './seance.service';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private seanceService = inject(SeanceService);

  private storageKey = 'ecine_user_reservations';

  private defaultOccupiedMap: Record<number, number[]> = {
    1: [4, 5, 12, 18],
    2: [8, 9, 21, 22],
    3: [14, 15, 30]
  };

  private getStoredReservations(): Reservation[] {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) return JSON.parse(data);
    } catch {}

    const initial: Reservation[] = [
      {
        id: 101,
        ticketNumber: 'TKT-PULP-9941',
        seatNumber: 12,
        status: 'CONFIRMED',
        createdAt: new Date().toISOString(),
        seanceId: 1,
        filmTitle: 'Pulp Fiction',
        posterUrl: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=800',
        filmDuration: 154,
        dateProjection: '2026-08-20',
        heureDebut: '14:00',
        heureFin: '16:30',
        salleNumero: 1,
        username: 'awa',
        userEmail: 'awa@cinego.com'
      }
    ];
    this.saveReservations(initial);
    return initial;
  }

  private saveReservations(list: Reservation[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(list));
  }

  getOccupiedSeats(seanceId: number): Observable<number[]> {
    const list = this.getStoredReservations().filter(
      r => r.seanceId === seanceId && r.status === 'CONFIRMED'
    );
    const fromStorage = list.map(r => r.seatNumber);
    const defaults = this.defaultOccupiedMap[seanceId] || [15, 16];
    const combined = Array.from(new Set([...defaults, ...fromStorage]));
    return of(combined);
  }

  createReservation(seanceId: number, seatNumber: number): Observable<Reservation> {
    return this.seanceService.getAll().pipe(
      map(seances => {
        const sc = seances.find(s => s.id === seanceId) || seances[0];
        const user = this.authService.currentUser();

        const refCode = 'TKT-' + (sc?.film?.titre ? sc.film.titre.substring(0, 4).toUpperCase() : 'CINE') + '-' + Math.floor(1000 + Math.random() * 9000);

        const newReservation: Reservation = {
          id: Date.now(),
          ticketNumber: refCode,
          seatNumber: seatNumber,
          status: 'CONFIRMED',
          createdAt: new Date().toISOString(),
          seanceId: sc?.id || seanceId,
          filmTitle: sc?.film?.titre || 'Séance Cinéma',
          posterUrl: sc?.film?.medias?.[0]?.media || sc?.film?.photo || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
          filmDuration: sc?.film?.duree || 120,
          dateProjection: String(sc?.dateProjection || '2026-08-20'),
          heureDebut: String(sc?.heureDebut || '18:00'),
          heureFin: String(sc?.heureFin || '20:30'),
          salleNumero: sc?.salle?.numero || 1,
          username: user?.username || 'Client',
          userEmail: user?.email || 'client@cinego.com'
        };

        const existing = this.getStoredReservations();
        existing.unshift(newReservation);
        this.saveReservations(existing);

        return newReservation;
      })
    );
  }

  getMyReservations(): Observable<Reservation[]> {
    const all = this.getStoredReservations();
    const user = this.authService.currentUser();
    if (!user) return of(all);

    const userList = all.filter(r =>
      !r.username || r.username.toLowerCase() === user.username.toLowerCase()
    );
    return of(userList.length > 0 ? userList : all);
  }

  cancelReservation(id: number): Observable<{ message: string }> {
    const all = this.getStoredReservations();
    const idx = all.findIndex(r => r.id === id);
    if (idx !== -1) {
      all[idx].status = 'CANCELLED';
      this.saveReservations(all);
    }
    return of({ message: 'Réservation annulée avec succès' });
  }
}

