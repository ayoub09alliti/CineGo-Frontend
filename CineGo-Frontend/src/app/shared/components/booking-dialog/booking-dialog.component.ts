import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SeanceService } from '../../../core/services/seance.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Seance } from '../../../core/models/seance.model';
import { Reservation } from '../../../core/models/reservation.model';

@Component({
  selector: 'app-booking-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="booking-dialog-container">
      <div class="dialog-header d-flex justify-content-between align-items-center p-3 border-bottom border-secondary border-opacity-25">
        <div class="d-flex align-items-center gap-2">
          <div class="booking-badge">
            <mat-icon>theaters</mat-icon>
          </div>
          <div>
            <h2 class="dialog-title mb-0">Réservation de <span>Place de Cinéma</span></h2>
            <p class="dialog-subtitle mb-0">Sélectionnez votre séance et votre siège en salle</p>
          </div>
        </div>
        <button mat-icon-button class="btn-close-custom" (click)="dialogRef.close()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="dialog-content p-4">
        @if (!authService.isLoggedIn()) {
          <!-- Non-Authenticated Visitor Notice -->
          <div class="auth-gate-box text-center py-5">
            <div class="gate-icon mb-3">
              <mat-icon>lock</mat-icon>
            </div>
            <h3>Authentification Requise</h3>
            <p class="text-secondary max-w-md mx-auto mb-4">
              Pour réserver une place dans nos salles de projection, vous devez être connecté à votre compte eCine.
            </p>
            <div class="d-flex justify-content-center gap-3">
              <button class="btn btn-gold px-4 py-2" (click)="goToLogin()">
                <mat-icon class="me-2">login</mat-icon> Se Connecter
              </button>
              <button class="btn btn-outline-light px-4 py-2" (click)="dialogRef.close()">
                Fermer
              </button>
            </div>
          </div>
        } @else if (confirmedTicket()) {
          <!-- Real Confirmed Ticket Generated from Backend -->
          <div class="ticket-success-wrapper text-center py-3">
            <div class="success-icon-wrap mb-3">
              <mat-icon>check_circle</mat-icon>
            </div>
            <h3 class="ticket-heading">Réservation Confirmée !</h3>
            <p class="text-secondary small mb-4">Votre billet officiel est enregistré dans notre système.</p>

            <div class="confirmed-ticket-card text-start mx-auto p-3">
              <div class="d-flex justify-content-between align-items-start border-bottom border-secondary border-opacity-25 pb-2 mb-3">
                <div>
                  <span class="badge-vip">BILLET OFFICIEL eCine</span>
                  <h4 class="film-name mt-1 mb-0">{{ confirmedTicket()?.filmTitle }}</h4>
                </div>
                <span class="ticket-id">{{ confirmedTicket()?.ticketNumber }}</span>
              </div>

              <div class="row g-3">
                <div class="col-6">
                  <span class="t-label">Séance</span>
                  <span class="t-val">{{ confirmedTicket()?.dateProjection }} - {{ confirmedTicket()?.heureDebut }}</span>
                </div>
                <div class="col-6">
                  <span class="t-label">Salle & Siège</span>
                  <span class="t-val text-warning fw-bold">Salle {{ confirmedTicket()?.salleNumero }} — Siège N° {{ confirmedTicket()?.seatNumber }}</span>
                </div>
                <div class="col-6">
                  <span class="t-label">Titulaire</span>
                  <span class="t-val">{{ confirmedTicket()?.username }}</span>
                </div>
                <div class="col-6">
                  <span class="t-label">Tarif</span>
                  <span class="t-val fw-bold text-light">120 MAD (Payé)</span>
                </div>
              </div>
            </div>

            <div class="d-flex justify-content-center gap-3 mt-4">
              <button class="btn btn-gold px-4 py-2" (click)="finishAndClose()">
                <mat-icon class="me-2">confirmation_number</mat-icon> Voir Mes Réservations
              </button>
            </div>
          </div>
        } @else {
          <!-- Step 1: Select Seance -->
          <div class="mb-4">
            <label class="form-label text-light fw-bold">1. Choisissez une séance disponible :</label>
            <div class="seance-select-grid">
              @for (sc of seances(); track sc.id) {
                <div
                  class="seance-option-card"
                  [class.selected]="selectedSeance()?.id === sc.id"
                  (click)="onSelectSeance(sc)">
                  <div class="d-flex justify-content-between align-items-center mb-1">
                    <strong class="sc-film text-truncate">{{ sc.film?.titre }}</strong>
                    <span class="sc-salle">Salle {{ sc.salle?.numero }}</span>
                  </div>
                  <div class="sc-time d-flex align-items-center gap-2">
                    <mat-icon class="time-icon">schedule</mat-icon>
                    <span>{{ sc.heureDebut }}</span>
                    <span class="text-secondary small">({{ sc.dateProjection }})</span>
                  </div>
                </div>
              }
            </div>
          </div>

          @if (selectedSeance()) {
            <!-- Step 2: Theatre Seat Map -->
            <div class="mb-4">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <label class="form-label text-light fw-bold mb-0">2. Choisissez votre siège dans la salle :</label>
                <div class="seat-legend d-flex gap-3 small">
                  <span class="legend-item"><span class="seat-dot free"></span> Libre</span>
                  <span class="legend-item"><span class="seat-dot selected"></span> Choisi</span>
                  <span class="legend-item"><span class="seat-dot occupied"></span> Occupé</span>
                </div>
              </div>

              <!-- Curved Cinema Screen -->
              <div class="theatre-screen-container my-3">
                <div class="theatre-screen"></div>
                <span class="screen-label">ÉCRAN GÉANT 4K LASER</span>
              </div>

              <!-- Curved Seat Grid (48 seats: 6 rows x 8 columns) -->
              @if (isLoadingSeats()) {
                <div class="text-center py-3">
                  <mat-spinner diameter="30" class="mx-auto text-danger"></mat-spinner>
                </div>
              } @else {
                <div class="curved-seats-layout">
                  @for (row of seatRows; track row.letter) {
                    <div class="seat-row">
                      <span class="row-label">{{ row.letter }}</span>
                      <div class="seats-in-row">
                        @for (seatNum of row.seats; track seatNum) {
                          <button
                            type="button"
                            class="seat-btn"
                            [class.occupied]="isSeatOccupied(seatNum)"
                            [class.selected]="selectedSeat() === seatNum"
                            [disabled]="isSeatOccupied(seatNum)"
                            (click)="selectSeat(seatNum)"
                            [title]="'Siège N° ' + seatNum">
                            {{ seatNum }}
                          </button>
                        }
                      </div>
                      <span class="row-label">{{ row.letter }}</span>
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Booking Summary & Submission -->
            <div class="booking-summary-card p-3 d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div>
                <span class="text-secondary small d-block">Siège sélectionné</span>
                <strong class="text-warning fs-5">
                  {{ selectedSeat() ? 'Siège N° ' + selectedSeat() : 'Aucun siège choisi' }}
                </strong>
              </div>
              <div class="d-flex align-items-center gap-3">
                <div class="text-end">
                  <span class="text-secondary small d-block">Total à payer</span>
                  <span class="text-light fw-bold fs-5">120 MAD</span>
                </div>
                <button
                  class="btn btn-gold px-4 py-2"
                  [disabled]="!selectedSeat() || isBooking()"
                  (click)="confirmReservation()">
                  @if (isBooking()) {
                    <mat-spinner diameter="20" class="d-inline-block me-2"></mat-spinner>
                    <span>Réservation...</span>
                  } @else {
                    <mat-icon class="me-1">check</mat-icon>
                    <span>Confirmer la Réservation</span>
                  }
                </button>
              </div>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .booking-dialog-container {
      background: #121621;
      color: #F5F4F2;
      border-radius: 16px;
      overflow: hidden;
    }

    .booking-badge {
      width: 42px;
      height: 42px;
      background: linear-gradient(135deg, #E63946, #FFB703);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
    }

    .dialog-title {
      font-family: 'Playfair Display', serif;
      font-size: 1.4rem;
      font-weight: 700;
      color: #F5F4F2;

      span {
        color: #FFB703;
      }
    }

    .dialog-subtitle {
      font-size: 0.82rem;
      color: #94a3b8;
    }

    .btn-close-custom {
      color: #94a3b8;
      &:hover { color: #fff; }
    }

    .seance-select-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 10px;
      max-height: 160px;
      overflow-y: auto;
      padding-right: 4px;
    }

    .seance-option-card {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 10px;
      padding: 10px 14px;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 183, 3, 0.4);
      }

      &.selected {
        background: rgba(230, 57, 70, 0.15);
        border-color: #E63946;
        box-shadow: 0 0 15px rgba(230, 57, 70, 0.3);
      }

      .sc-film {
        font-size: 0.9rem;
        color: #F5F4F2;
      }

      .sc-salle {
        font-size: 0.75rem;
        background: rgba(255, 255, 255, 0.1);
        padding: 2px 6px;
        border-radius: 6px;
        color: #cbd5e1;
      }

      .sc-time {
        font-size: 0.85rem;
        color: #FFB703;
        font-weight: 600;

        .time-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
        }
      }
    }

    .theatre-screen-container {
      text-align: center;
      perspective: 300px;

      .theatre-screen {
        height: 8px;
        width: 80%;
        margin: 0 auto 6px;
        background: linear-gradient(90deg, rgba(230, 57, 70, 0.1), #E63946, #FFB703, #E63946, rgba(230, 57, 70, 0.1));
        border-radius: 50% / 100% 100% 0 0;
        box-shadow: 0 4px 20px rgba(230, 57, 70, 0.5);
      }

      .screen-label {
        font-size: 0.7rem;
        letter-spacing: 2px;
        color: #64748b;
        font-weight: 600;
      }
    }

    .curved-seats-layout {
      display: flex;
      flex-direction: column;
      gap: 8px;
      align-items: center;

      .seat-row {
        display: flex;
        align-items: center;
        gap: 8px;

        .row-label {
          font-size: 0.75rem;
          font-weight: 700;
          color: #64748b;
          width: 16px;
          text-align: center;
        }

        .seats-in-row {
          display: flex;
          gap: 6px;
        }
      }
    }

    .seat-btn {
      width: 32px;
      height: 32px;
      border-radius: 8px 8px 4px 4px;
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.25);
      color: #cbd5e1;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover:not(:disabled) {
        border-color: #FFB703;
        color: #FFB703;
        transform: translateY(-2px);
      }

      &.selected {
        background: #FFB703;
        border-color: #FFB703;
        color: #0B0B10;
        font-weight: 800;
        box-shadow: 0 0 12px rgba(255, 183, 3, 0.6);
        transform: scale(1.1);
      }

      &.occupied {
        background: rgba(255, 255, 255, 0.08);
        border-color: transparent;
        color: #475569;
        cursor: not-allowed;
        text-decoration: line-through;
      }
    }

    .seat-legend {
      .legend-item {
        display: flex;
        align-items: center;
        gap: 6px;
        color: #94a3b8;

        .seat-dot {
          width: 10px;
          height: 10px;
          border-radius: 3px;

          &.free { border: 1px solid rgba(255, 255, 255, 0.4); }
          &.selected { background: #FFB703; }
          &.occupied { background: #475569; }
        }
      }
    }

    .booking-summary-card {
      background: rgba(11, 11, 16, 0.7);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
    }

    .btn-gold {
      background: linear-gradient(135deg, #E63946, #D90429);
      color: #fff;
      border: none;
      border-radius: 10px;
      font-weight: 700;
      box-shadow: 0 4px 15px rgba(230, 57, 70, 0.4);

      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(230, 57, 70, 0.6);
        color: #fff;
      }
    }

    .confirmed-ticket-card {
      background: rgba(11, 11, 16, 0.85);
      border: 2px dashed rgba(255, 183, 3, 0.5);
      border-radius: 14px;
      max-width: 480px;

      .badge-vip {
        background: #FFB703;
        color: #0B0B10;
        font-size: 0.7rem;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 6px;
      }

      .film-name {
        font-family: 'Playfair Display', serif;
        font-size: 1.2rem;
        color: #F5F4F2;
      }

      .ticket-id {
        font-family: monospace;
        font-size: 0.8rem;
        color: #FFB703;
        font-weight: 700;
      }

      .t-label {
        font-size: 0.7rem;
        color: #64748b;
        text-transform: uppercase;
        display: block;
      }

      .t-val {
        font-size: 0.9rem;
        color: #e2e8f0;
      }
    }

    .gate-icon, .success-icon-wrap {
      mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        color: #FFB703;
      }
    }

    .success-icon-wrap mat-icon {
      color: #10B981;
    }
  `]
})
export class BookingDialogComponent implements OnInit {
  authService = inject(AuthService);
  private seanceService = inject(SeanceService);
  private reservationService = inject(ReservationService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  seances = signal<Seance[]>([]);
  selectedSeance = signal<Seance | null>(null);
  occupiedSeats = signal<number[]>([]);
  selectedSeat = signal<number | null>(null);

  isLoadingSeats = signal(false);
  isBooking = signal(false);
  confirmedTicket = signal<Reservation | null>(null);

  seatRows = [
    { letter: 'A', seats: [1, 2, 3, 4, 5, 6, 7, 8] },
    { letter: 'B', seats: [9, 10, 11, 12, 13, 14, 15, 16] },
    { letter: 'C', seats: [17, 18, 19, 20, 21, 22, 23, 24] },
    { letter: 'D', seats: [25, 26, 27, 28, 29, 30, 31, 32] },
    { letter: 'E', seats: [33, 34, 35, 36, 37, 38, 39, 40] },
    { letter: 'F', seats: [41, 42, 43, 44, 45, 46, 47, 48] }
  ];

  constructor(
    public dialogRef: MatDialogRef<BookingDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data?: { preselectedSeanceId?: number; seanceId?: number; filmId?: number }
  ) {}

  ngOnInit(): void {
    this.loadSeances();
  }

  loadSeances() {
    this.seanceService.getAll().subscribe((data) => {
      this.seances.set(data);
      const targetSeanceId = this.data?.seanceId || this.data?.preselectedSeanceId;
      if (targetSeanceId) {
        const found = data.find(s => s.id === targetSeanceId);
        if (found) {
          this.onSelectSeance(found);
          return;
        }
      }
      if (this.data?.filmId) {
        const foundFilm = data.find(s => s.film?.id === this.data?.filmId);
        if (foundFilm) {
          this.onSelectSeance(foundFilm);
          return;
        }
      }
      if (data.length > 0) {
        this.onSelectSeance(data[0]);
      }
    });
  }

  onSelectSeance(seance: Seance) {
    this.selectedSeance.set(seance);
    this.selectedSeat.set(null);
    this.isLoadingSeats.set(true);

    if (seance.id) {
      this.reservationService.getOccupiedSeats(seance.id).subscribe((seats) => {
        this.occupiedSeats.set(seats);
        this.isLoadingSeats.set(false);
      });
    }
  }

  isSeatOccupied(seatNum: number): boolean {
    return this.occupiedSeats().includes(seatNum);
  }

  selectSeat(seatNum: number) {
    if (this.isSeatOccupied(seatNum)) return;
    this.selectedSeat.set(seatNum);
  }

  confirmReservation() {
    const sc = this.selectedSeance();
    const seat = this.selectedSeat();
    if (!sc?.id || !seat) return;

    this.isBooking.set(true);
    this.reservationService.createReservation(sc.id, seat).subscribe({
      next: (ticket) => {
        this.isBooking.set(false);
        this.confirmedTicket.set(ticket);
        this.notificationService.success(`Billet réservé avec succès ! Réf: ${ticket.ticketNumber}`);
      },
      error: (err) => {
        this.isBooking.set(false);
        const msg = err.error?.message || 'Erreur lors de la réservation de ce siège';
        this.notificationService.error(msg);
        // Refresh occupied seats in case of conflict
        if (sc.id) {
          this.reservationService.getOccupiedSeats(sc.id).subscribe(s => this.occupiedSeats.set(s));
        }
      }
    });
  }

  finishAndClose() {
    this.dialogRef.close(this.confirmedTicket());
    this.router.navigate(['/mis-reservas']);
  }

  goToLogin() {
    this.dialogRef.close();
    this.router.navigate(['/login']);
  }
}
