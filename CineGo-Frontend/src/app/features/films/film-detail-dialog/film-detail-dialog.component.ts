import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { Film } from '../../../core/models/film.model';
import { FilmRating, RatingSummary } from '../../../core/models/rating.model';
import { RatingService } from '../../../core/services/rating.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-film-detail-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule
  ],
  template: `
    <div class="film-detail-container">
      <div class="hero-backdrop" [style.backgroundImage]="'url(' + getBackdropUrl() + ')'">
        <div class="backdrop-gradient"></div>
        <button mat-icon-button class="btn-close-custom" (click)="dialogRef.close()">
          <mat-icon>close</mat-icon>
        </button>
        <div class="hero-content">
          <span class="genre-tag">{{ data.genre?.libelle || 'Cinéma' }}</span>
          <h2 class="film-title">{{ data.titre }}</h2>
          <div class="meta-row">
            <span class="meta-item"><mat-icon>schedule</mat-icon> {{ data.duree }} min</span>
            <span class="meta-item"><mat-icon>calendar_today</mat-icon> {{ data.annee }}</span>
            <span class="meta-item"><mat-icon>flag</mat-icon> {{ data.nationalite?.libelle || 'International' }}</span>
            <div class="rating-badge" (click)="scrollToReviews()">
              <mat-icon class="star-icon">star</mat-icon>
              <strong>{{ ratingSummary().average | number:'1.1-1' }}</strong>
              <small>({{ ratingSummary().count }} avis)</small>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-body p-4">
        <div class="row g-4">
          <!-- Cast & Details -->
          <div class="col-lg-7">
            <h4 class="section-heading mb-3"><mat-icon>movie</mat-icon> Réalisateur & Distribution</h4>
            @if (data.realisateur) {
              <div class="director-box mb-3">
                <span class="label">Réalisé par :</span>
                <span class="director-name">{{ data.realisateur.prenom }} {{ data.realisateur.nom }}</span>
              </div>
            }

            <div class="mb-4">
              <span class="label d-block mb-2">Acteurs Principaux :</span>
              @if (data.acteurs && data.acteurs.length > 0) {
                <div class="d-flex flex-wrap gap-2">
                  @for (acteur of data.acteurs; track acteur.id) {
                    <span class="actor-chip">
                      <mat-icon>person</mat-icon> {{ acteur.prenom }} {{ acteur.nom }}
                    </span>
                  }
                </div>
              } @else {
                <p class="text-secondary small fst-italic">Informations de casting non renseignées.</p>
              }
            </div>

            <!-- Reviews List -->
            <h4 class="section-heading mb-3 mt-4" id="reviews-section"><mat-icon>reviews</mat-icon> Avis des spectateurs</h4>
            @if (reviews().length === 0) {
              <p class="text-secondary small fst-italic">Soyez le premier spectateur à noter ce chef-d'œuvre !</p>
            } @else {
              <div class="reviews-list">
                @for (rev of reviews(); track rev.id) {
                  <div class="review-item mb-3">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <span class="review-author"><mat-icon class="user-icon">account_circle</mat-icon> {{ rev.username }}</span>
                      <div class="stars-display">
                        @for (star of [1,2,3,4,5]; track star) {
                          <mat-icon [class.filled]="star <= rev.score">star</mat-icon>
                        }
                      </div>
                    </div>
                    @if (rev.comment) {
                      <p class="review-comment mb-0">{{ rev.comment }}</p>
                    }
                  </div>
                }
              </div>
            }
          </div>

          <!-- User Rating & Voting Column -->
          <div class="col-lg-5">
            <div class="rating-box-card">
              <h5 class="rating-box-title"><mat-icon>rate_review</mat-icon> Votre Note</h5>

              @if (authService.isLoggedIn()) {
                <p class="small text-secondary mb-3">Donnez votre avis sur le film pour orienter la communauté :</p>
                
                <!-- 5-Star Interactive Selector -->
                <div class="interactive-stars mb-3">
                  @for (star of [1,2,3,4,5]; track star) {
                    <button type="button" class="star-btn" (click)="selectedScore.set(star)">
                      <mat-icon [class.active]="star <= selectedScore()">star</mat-icon>
                    </button>
                  }
                  <span class="score-label ms-2">{{ selectedScore() }}/5</span>
                </div>

                <div class="mb-3">
                  <textarea
                    class="form-control-comment"
                    rows="3"
                    [(ngModel)]="userComment"
                    placeholder="Écrivez un court commentaire (optionnel)..."></textarea>
                </div>

                <button class="btn btn-rate w-100 py-2 fw-bold" [disabled]="selectedScore() === 0 || isSubmitting()" (click)="submitRating()">
                  <mat-icon class="me-1">check</mat-icon>
                  {{ isSubmitting() ? 'Enregistrement...' : 'Enregistrer ma note' }}
                </button>
              } @else {
                <div class="visitor-lock-box text-center py-4">
                  <mat-icon class="lock-icon mb-2">lock</mat-icon>
                  <p class="small text-light mb-3">Connectez-vous pour évaluer ce film et laisser votre avis.</p>
                  <button class="btn btn-outline-gold btn-sm w-100 py-2" (click)="goToLogin()">
                    <mat-icon class="me-1">login</mat-icon> Se connecter
                  </button>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .film-detail-container {
      background: #121621;
      color: #F5F4F2;
      border-radius: 16px;
      overflow: hidden;
    }

    .hero-backdrop {
      height: 280px;
      background-size: cover;
      background-position: center;
      position: relative;
      padding: 1.5rem;
      display: flex;
      align-items: flex-end;

      .backdrop-gradient {
        position: absolute;
        inset: 0;
        background: linear-gradient(to top, #121621 10%, rgba(18, 22, 33, 0.6) 60%, rgba(0, 0, 0, 0.7) 100%);
      }

      .btn-close-custom {
        position: absolute;
        top: 12px;
        right: 12px;
        color: #fff;
        background: rgba(0, 0, 0, 0.5);
        z-index: 5;
      }

      .hero-content {
        position: relative;
        z-index: 3;

        .genre-tag {
          background: #E63946;
          color: #fff;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          padding: 3px 10px;
          border-radius: 8px;
          display: inline-block;
          margin-bottom: 0.5rem;
        }

        .film-title {
          font-family: 'Playfair Display', serif;
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: 0.5rem;
          text-shadow: 0 4px 15px rgba(0, 0, 0, 0.8);
        }

        .meta-row {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;

          .meta-item {
            font-size: 0.85rem;
            color: #cbd5e1;
            display: flex;
            align-items: center;
            gap: 4px;

            mat-icon {
              font-size: 16px;
              width: 16px;
              height: 16px;
              color: #94a3b8;
            }
          }

          .rating-badge {
            background: rgba(255, 183, 3, 0.2);
            border: 1px solid rgba(255, 183, 3, 0.5);
            color: #FFB703;
            padding: 4px 10px;
            border-radius: 12px;
            font-size: 0.85rem;
            display: inline-flex;
            align-items: center;
            gap: 4px;
            cursor: pointer;

            .star-icon {
              font-size: 16px;
              width: 16px;
              height: 16px;
            }
          }
        }
      }
    }

    .section-heading {
      font-family: 'Playfair Display', serif;
      font-size: 1.15rem;
      font-weight: 700;
      color: #F5F4F2;
      display: flex;
      align-items: center;
      gap: 8px;

      mat-icon {
        color: #E63946;
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    .director-box {
      .label {
        font-size: 0.8rem;
        color: #94a3b8;
        margin-right: 6px;
      }
      .director-name {
        font-weight: 600;
        color: #FFB703;
      }
    }

    .label {
      font-size: 0.8rem;
      color: #94a3b8;
    }

    .actor-chip {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 0.8rem;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: #e2e8f0;

      mat-icon {
        font-size: 14px;
        width: 14px;
        height: 14px;
        color: #64748b;
      }
    }

    .reviews-list {
      max-height: 200px;
      overflow-y: auto;
      padding-right: 8px;

      .review-item {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 10px;
        padding: 10px 14px;

        .review-author {
          font-size: 0.85rem;
          font-weight: 600;
          color: #e2e8f0;
          display: flex;
          align-items: center;
          gap: 4px;

          .user-icon {
            font-size: 16px;
            width: 16px;
            height: 16px;
            color: #94a3b8;
          }
        }

        .stars-display mat-icon {
          font-size: 14px;
          width: 14px;
          height: 14px;
          color: #475569;

          &.filled {
            color: #FFB703;
          }
        }

        .review-comment {
          font-size: 0.85rem;
          color: #cbd5e1;
          margin-top: 4px;
        }
      }
    }

    .rating-box-card {
      background: rgba(11, 11, 16, 0.7);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      padding: 1.25rem;

      .rating-box-title {
        font-size: 1rem;
        font-weight: 700;
        color: #F5F4F2;
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 0.75rem;

        mat-icon {
          color: #FFB703;
          font-size: 18px;
          width: 18px;
          height: 18px;
        }
      }
    }

    .interactive-stars {
      display: flex;
      align-items: center;

      .star-btn {
        background: transparent;
        border: none;
        padding: 2px;
        cursor: pointer;

        mat-icon {
          font-size: 26px;
          width: 26px;
          height: 26px;
          color: #475569;
          transition: color 0.2s ease, transform 0.2s ease;

          &.active {
            color: #FFB703;
            transform: scale(1.1);
          }
        }

        &:hover mat-icon {
          color: #FFB703;
        }
      }

      .score-label {
        font-weight: 700;
        color: #FFB703;
        font-size: 1.1rem;
      }
    }

    .form-control-comment {
      width: 100%;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 10px;
      color: #F5F4F2;
      padding: 8px 12px;
      font-size: 0.85rem;

      &:focus {
        outline: none;
        border-color: #E63946;
        background: rgba(255, 255, 255, 0.08);
      }
    }

    .btn-rate {
      background: linear-gradient(135deg, #E63946, #D90429);
      color: #fff;
      border: none;
      border-radius: 10px;
      box-shadow: 0 4px 12px rgba(230, 57, 70, 0.4);

      &:hover:not(:disabled) {
        transform: translateY(-2px);
      }
    }

    .visitor-lock-box {
      .lock-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
        color: #FFB703;
      }
    }

    .btn-outline-gold {
      border: 1px solid #FFB703;
      color: #FFB703;
      border-radius: 10px;
      background: rgba(255, 183, 3, 0.05);

      &:hover {
        background: #FFB703;
        color: #0B0B10;
      }
    }
  `]
})
export class FilmDetailDialogComponent implements OnInit {
  authService = inject(AuthService);
  private ratingService = inject(RatingService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  ratingSummary = signal<RatingSummary>({ average: 0, count: 0 });
  reviews = signal<FilmRating[]>([]);
  selectedScore = signal<number>(5);
  userComment = '';
  isSubmitting = signal(false);

  constructor(
    public dialogRef: MatDialogRef<FilmDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Film
  ) {}

  ngOnInit(): void {
    if (this.data && this.data.id) {
      this.loadRatingData();
    }
  }

  loadRatingData() {
    this.ratingService.getAverageRating(this.data.id!).subscribe((res) => {
      this.ratingSummary.set(res);
    });

    this.ratingService.getFilmRatings(this.data.id!).subscribe((res) => {
      this.reviews.set(res);
    });

    if (this.authService.isLoggedIn()) {
      this.ratingService.getMyRating(this.data.id!).subscribe((res) => {
        if (res) {
          this.selectedScore.set(res.score);
          this.userComment = res.comment || '';
        }
      });
    }
  }

  submitRating() {
    if (!this.data.id || this.selectedScore() === 0) return;

    this.isSubmitting.set(true);
    this.ratingService.rateFilm(this.data.id, this.selectedScore(), this.userComment).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.notificationService.success('Votre évaluation a été enregistrée avec succès !');
        this.loadRatingData();
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.notificationService.error(err.error?.message || 'Erreur lors de la notation');
      }
    });
  }

  scrollToReviews() {
    const el = document.getElementById('reviews-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  }

  goToLogin() {
    this.dialogRef.close();
    this.router.navigate(['/login']);
  }

  getBackdropUrl(): string {
    return this.data.photo || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200';
  }
}
