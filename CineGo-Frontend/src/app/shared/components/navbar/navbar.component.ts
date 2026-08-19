import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDialog } from '@angular/material/dialog';
import { BookingDialogComponent } from '../booking-dialog/booking-dialog.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatBadgeModule
  ],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-cinema-nav sticky-top">
      <div class="container-fluid px-lg-4">
        <!-- Brand -->
        <a class="navbar-brand d-flex align-items-center gap-2" routerLink="/">
          <div class="brand-logo-icon">
            <mat-icon>movie_filter</mat-icon>
          </div>
          <div class="brand-text">
            <span class="brand-name">e<span>Cine</span></span>
            <span class="brand-tagline">CINEMA EXPERIENCE</span>
          </div>
        </a>

        <!-- Mobile Toggle Button -->
        <button
          class="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Toggle navigation">
          <mat-icon class="text-dark">menu</mat-icon>
        </button>

        <!-- Navbar Links -->
        <div class="collapse navbar-collapse" id="navbarContent">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4 gap-lg-1">
            <li class="nav-item">
              <a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
                <mat-icon class="nav-icon">home</mat-icon> Accueil
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/films" routerLinkActive="active">
                <mat-icon class="nav-icon">theaters</mat-icon> Films
              </a>
            </li>

            <!-- Logged-in USER Links -->
            @if (authService.isLoggedIn()) {
              <li class="nav-item">
                <a class="nav-link" routerLink="/seances" routerLinkActive="active">
                  <mat-icon class="nav-icon">schedule</mat-icon> Séances
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/mis-reservas" routerLinkActive="active">
                  <mat-icon class="nav-icon">confirmation_number</mat-icon> Mes Réservations
                </a>
              </li>
            }
          </ul>

          <!-- Right Action Items -->
          <div class="d-flex align-items-center gap-3">
            @if (authService.isLoggedIn()) {
              <button class="btn btn-cinema-action px-3 py-2" (click)="openBookingDialog()">
                <mat-icon class="action-btn-icon">local_activity</mat-icon> Réserver Billet
              </button>

              <!-- User Profile Menu using Angular Material Menu -->
              <button
                type="button"
                class="btn-profile-badge"
                [matMenuTriggerFor]="userMatMenu">
                <div class="user-avatar">
                  {{ authService.currentUser()?.username?.charAt(0)?.toUpperCase() }}
                </div>
                <div class="d-none d-md-block text-start">
                  <span class="d-block fw-bold text-dark small">{{ authService.currentUser()?.username }}</span>
                  <span class="user-role-tag">CLIENT VIP</span>
                </div>
                <mat-icon class="user-arrow text-secondary">arrow_drop_down</mat-icon>
              </button>

              <mat-menu #userMatMenu="matMenu" class="cinema-mat-menu">
                <div class="px-3 py-2 border-bottom border-light mb-1">
                  <div class="fw-bold text-dark">{{ authService.currentUser()?.username }}</div>
                  <div class="small text-muted">{{ authService.currentUser()?.email }}</div>
                  <span class="badge bg-danger text-light mt-1">Espace Client</span>
                </div>
                <a mat-menu-item routerLink="/mis-reservas">
                  <mat-icon>confirmation_number</mat-icon>
                  <span>Mes Réservations</span>
                </a>
                <div class="menu-divider"></div>
                <button mat-menu-item (click)="logout()" class="text-danger">
                  <mat-icon class="text-danger">logout</mat-icon>
                  <span>Déconnexion</span>
                </button>
              </mat-menu>
            } @else {
              <!-- Visitor Auth Buttons -->
              <a routerLink="/login" class="btn btn-outline-secondary px-3 py-2 fw-medium d-flex align-items-center gap-1">
                <mat-icon class="small-icon">login</mat-icon> Connexion
              </a>
              <a routerLink="/register" class="btn btn-cinema-action px-3 py-2 fw-bold d-flex align-items-center gap-1">
                <mat-icon class="small-icon">person_add</mat-icon> Inscription
              </a>
            }
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .bg-cinema-nav {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(15px);
      border-bottom: 1px solid #e2e8f0;
      padding: 0.75rem 0;
      z-index: 1000;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
    }

    .brand-logo-icon {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #e63946, #d90429);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      box-shadow: 0 4px 15px rgba(230, 57, 70, 0.3);

      mat-icon {
        font-size: 22px;
        width: 22px;
        height: 22px;
      }
    }

    .brand-text {
      display: flex;
      flex-direction: column;

      .brand-name {
        font-family: 'Playfair Display', serif;
        font-size: 1.45rem;
        font-weight: 800;
        color: #0f172a;
        letter-spacing: -0.5px;
        line-height: 1.1;

        span {
          color: #e63946;
        }
      }

      .brand-tagline {
        font-size: 0.62rem;
        letter-spacing: 2px;
        color: #d97706;
        font-weight: 700;
      }
    }

    .nav-link {
      color: #475569 !important;
      font-weight: 600;
      font-size: 0.92rem;
      padding: 0.5rem 0.9rem !important;
      border-radius: 10px;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.25s ease;
      background: transparent;

      .nav-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        color: #64748b;
      }

      &:hover {
        color: #e63946 !important;
        background: #f1f5f9;

        .nav-icon {
          color: #e63946;
        }
      }

      &.active {
        color: #e63946 !important;
        background: rgba(230, 57, 70, 0.08);
        border: 1px solid rgba(230, 57, 70, 0.2);

        .nav-icon {
          color: #e63946;
        }
      }
    }

    .btn-cinema-action {
      background: linear-gradient(135deg, #e63946, #d90429);
      color: #fff;
      border: none;
      border-radius: 10px;
      font-weight: 600;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      gap: 6px;
      box-shadow: 0 4px 15px rgba(230, 57, 70, 0.3);
      transition: all 0.25s ease;

      .action-btn-icon, .small-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(230, 57, 70, 0.4);
        color: #fff;
      }
    }

    .btn-profile-badge {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 30px;
      padding: 4px 12px 4px 4px;
      display: flex;
      align-items: center;
      gap: 8px;
      color: #0f172a;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        border-color: #e63946;
        background: #e2e8f0;
      }

      .user-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: linear-gradient(135deg, #e63946, #d90429);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 0.85rem;
      }

      .user-role-tag {
        font-size: 0.68rem;
        color: #d97706;
        font-weight: 700;
        letter-spacing: 0.5px;
      }

      .user-arrow {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    .menu-divider {
      height: 1px;
      background: #e2e8f0;
      margin: 4px 0;
    }

    .small-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);
  private dialog = inject(MatDialog);

  openBookingDialog() {
    this.dialog.open(BookingDialogComponent, {
      width: '650px',
      panelClass: 'custom-dialog-container'
    });
  }

  logout() {
    this.authService.logout();
  }
}
