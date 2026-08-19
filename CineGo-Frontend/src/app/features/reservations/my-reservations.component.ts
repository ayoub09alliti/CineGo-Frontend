import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { ReservationService } from '../../core/services/reservation.service';
import { NotificationService } from '../../core/services/notification.service';
import { Reservation } from '../../core/models/reservation.model';
import { BookingDialogComponent } from '../../shared/components/booking-dialog/booking-dialog.component';

@Component({
  selector: 'app-my-reservations',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="reservations-page container py-5">
      <div class="header-section mb-5">
        <div class="d-flex justify-content-between align-items-end flex-wrap gap-3">
          <div>
            <span class="badge-tag"><mat-icon>confirmation_number</mat-icon> Mon Espace Réservations</span>
            <h1 class="page-title mt-2">Mes <span>Billets</span> & Séances</h1>
            <p class="subtitle text-secondary">Retrouvez tous vos billets réservés, vos sièges attitrés et vos e-pass d'accès.</p>
          </div>
          <button class="btn btn-gold px-4 py-2" (click)="openNewBooking()">
            <mat-icon class="me-2">add</mat-icon> Nouvelle Réservation
          </button>
        </div>
      </div>

      @if (isLoading()) {
        <div class="text-center py-5">
          <mat-spinner diameter="48" class="mx-auto text-danger"></mat-spinner>
          <p class="text-secondary mt-3">Chargement de vos réservations en direct...</p>
        </div>
      } @else if (reservations().length === 0) {
        <div class="empty-state-card text-center py-5">
          <div class="empty-icon-wrapper mb-3">
            <mat-icon>theater_comedy</mat-icon>
          </div>
          <h3>Aucun Billet Enregistré</h3>
          <p class="text-secondary mb-4">Vous n'avez pas encore réservé de séance de cinéma.</p>
          <button class="btn btn-gold px-4 py-2" (click)="openNewBooking()">
            <mat-icon class="me-2">movie</mat-icon> Explorer les Films et Réserver
          </button>
        </div>
      } @else {
        <div class="row g-4">
          @for (res of reservations(); track res.id) {
            <div class="col-lg-6">
              <div class="ticket-card" [class.cancelled]="res.status === 'CANCELLED'">
                <div class="ticket-left">
                  <img [src]="res.posterUrl || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500'" [alt]="res.filmTitle" class="ticket-poster" />
                </div>

                <div class="ticket-center">
                  <div class="d-flex justify-content-between align-items-start mb-2">
                    <span class="status-badge" [class.status-confirmed]="res.status === 'CONFIRMED'" [class.status-cancelled]="res.status === 'CANCELLED'">
                      <mat-icon class="status-icon">{{ res.status === 'CONFIRMED' ? 'check_circle' : 'cancel' }}</mat-icon>
                      {{ res.status === 'CONFIRMED' ? 'Confirmé' : 'Annulé' }}
                    </span>
                    <span class="ticket-ref">REF: {{ res.ticketNumber }}</span>
                  </div>

                  <h3 class="film-title mb-1">{{ res.filmTitle }}</h3>
                  
                  <div class="ticket-details-grid my-3">
                    <div class="detail-item">
                      <span class="label">Date</span>
                      <span class="value"><mat-icon>calendar_today</mat-icon> {{ res.dateProjection || 'Aujourd’hui' }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="label">Horaire</span>
                      <span class="value"><mat-icon>schedule</mat-icon> {{ res.heureDebut }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="label">Salle</span>
                      <span class="value"><mat-icon>meeting_room</mat-icon> Salle {{ res.salleNumero }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="label">Siège N°</span>
                      <span class="value highlight"><mat-icon>chair</mat-icon> Siège {{ res.seatNumber }}</span>
                    </div>
                  </div>

                  <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top border-secondary border-opacity-25">
                    <span class="ticket-price">120 MAD <small class="text-secondary">(Payé)</small></span>

                    @if (res.status === 'CONFIRMED') {
                      <button class="btn btn-outline-danger btn-sm" (click)="cancelTicket(res.id)">
                        <mat-icon class="small-icon">close</mat-icon> Annuler le billet
                      </button>
                    } @else {
                      <span class="text-secondary small fst-italic">Billet non remboursable</span>
                    }
                  </div>
                </div>

                <div class="ticket-stub">
                  <div class="barcode-vertical">
                    <span class="barcode-line"></span>
                    <span class="barcode-line w-2"></span>
                    <span class="barcode-line"></span>
                    <span class="barcode-line w-3"></span>
                    <span class="barcode-line"></span>
                  </div>
                  <span class="stub-code">{{ res.ticketNumber.substring(res.ticketNumber.length - 6) }}</span>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .reservations-page {
      min-height: 80vh;
    }

    .badge-tag {
      background: rgba(230, 57, 70, 0.15);
      border: 1px solid rgba(230, 57, 70, 0.4);
      color: #E63946;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 0.82rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 6px;

      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
    }

    .page-title {
      font-family: 'Playfair Display', serif;
      font-size: 2.3rem;
      font-weight: 800;
      color: #F5F4F2;

      span {
        color: #FFB703;
      }
    }

    .btn-gold {
      background: linear-gradient(135deg, #E63946, #D90429);
      color: #fff;
      border: none;
      border-radius: 12px;
      font-weight: 600;
      box-shadow: 0 4px 15px rgba(230, 57, 70, 0.4);
      display: inline-flex;
      align-items: center;
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(230, 57, 70, 0.6);
        color: #fff;
      }
    }

    .empty-state-card {
      background: rgba(18, 22, 33, 0.6);
      border: 1px dashed rgba(255, 255, 255, 0.15);
      border-radius: 20px;

      .empty-icon-wrapper {
        width: 70px;
        height: 70px;
        background: rgba(230, 57, 70, 0.1);
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #E63946;

        mat-icon {
          font-size: 36px;
          width: 36px;
          height: 36px;
        }
      }

      h3 {
        font-family: 'Playfair Display', serif;
        color: #F5F4F2;
      }
    }

    .ticket-card {
      display: flex;
      background: rgba(18, 22, 33, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
      position: relative;
      transition: transform 0.3s ease, border-color 0.3s ease;

      &:hover {
        transform: translateY(-4px);
        border-color: rgba(255, 183, 3, 0.4);
      }

      &.cancelled {
        opacity: 0.65;
        filter: grayscale(0.4);
      }

      .ticket-left {
        width: 120px;
        flex-shrink: 0;

        .ticket-poster {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      }

      .ticket-center {
        flex: 1;
        padding: 1.2rem 1.4rem;

        .film-title {
          font-family: 'Playfair Display', serif;
          font-size: 1.25rem;
          color: #F5F4F2;
          font-weight: 700;
        }

        .ticket-ref {
          font-family: monospace;
          font-size: 0.75rem;
          color: #94a3b8;
          letter-spacing: 0.5px;
        }

        .status-badge {
          font-size: 0.75rem;
          padding: 3px 10px;
          border-radius: 12px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 4px;

          .status-icon {
            font-size: 14px;
            width: 14px;
            height: 14px;
          }

          &.status-confirmed {
            background: rgba(16, 185, 129, 0.15);
            color: #10B981;
            border: 1px solid rgba(16, 185, 129, 0.3);
          }

          &.status-cancelled {
            background: rgba(239, 68, 68, 0.15);
            color: #EF4444;
            border: 1px solid rgba(239, 68, 68, 0.3);
          }
        }

        .ticket-details-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px 16px;

          .detail-item {
            .label {
              display: block;
              font-size: 0.7rem;
              color: #64748b;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }

            .value {
              font-size: 0.88rem;
              color: #e2e8f0;
              font-weight: 500;
              display: flex;
              align-items: center;
              gap: 4px;

              mat-icon {
                font-size: 14px;
                width: 14px;
                height: 14px;
                color: #94a3b8;
              }

              &.highlight {
                color: #FFB703;
                font-weight: 700;

                mat-icon {
                  color: #FFB703;
                }
              }
            }
          }
        }

        .ticket-price {
          font-size: 1.1rem;
          font-weight: 800;
          color: #F5F4F2;
        }

        .small-icon {
          font-size: 14px;
          width: 14px;
          height: 14px;
          vertical-align: middle;
          margin-right: 2px;
        }
      }

      .ticket-stub {
        width: 45px;
        background: rgba(11, 11, 16, 0.8);
        border-left: 2px dashed rgba(255, 255, 255, 0.15);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 8px;

        .barcode-vertical {
          display: flex;
          gap: 3px;
          height: 80px;

          .barcode-line {
            width: 1px;
            height: 100%;
            background: rgba(255, 255, 255, 0.4);

            &.w-2 { width: 2px; }
            &.w-3 { width: 3px; }
          }
        }

        .stub-code {
          font-family: monospace;
          font-size: 0.65rem;
          color: #94a3b8;
          margin-top: 6px;
          transform: rotate(90deg);
        }
      }
    }
  `]
})
export class MyReservationsComponent implements OnInit {
  private reservationService = inject(ReservationService);
  private notificationService = inject(NotificationService);
  private dialog = inject(MatDialog);

  reservations = signal<Reservation[]>([]);
  isLoading = signal(true);

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations() {
    this.isLoading.set(true);
    this.reservationService.getMyReservations().subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  cancelTicket(id: number) {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) return;

    this.reservationService.cancelReservation(id).subscribe({
      next: () => {
        this.notificationService.success('Réservation annulée avec succès');
        this.loadReservations();
      },
      error: (err) => {
        const msg = err.error?.message || "Impossible d'annuler cette réservation";
        this.notificationService.error(msg);
      }
    });
  }

  openNewBooking() {
    const dialogRef = this.dialog.open(BookingDialogComponent, {
      width: '650px',
      panelClass: 'custom-dialog-container'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadReservations();
      }
    });
  }
}
