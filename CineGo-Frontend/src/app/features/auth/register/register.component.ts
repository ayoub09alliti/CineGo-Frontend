import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="auth-page-container">
      <div class="auth-card-wrapper">
        <div class="auth-brand-header">
          <div class="brand-badge">
            <mat-icon>person_add</mat-icon>
          </div>
          <h1>Créer un compte <span>eCine</span></h1>
          <p>Rejoignez la communauté des passionnés de cinéma pour réserver vos séances en avant-première.</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group mb-3">
            <label class="form-label text-light fw-medium">Nom d'utilisateur</label>
            <div class="input-group-custom">
              <mat-icon class="input-icon">person</mat-icon>
              <input type="text" formControlName="username" class="form-control-custom" placeholder="ex: cinephile99" />
            </div>
            @if (registerForm.get('username')?.touched && registerForm.get('username')?.invalid) {
              <small class="text-danger mt-1 d-block">Le nom d'utilisateur doit comporter au moins 3 caractères</small>
            }
          </div>

          <div class="form-group mb-3">
            <label class="form-label text-light fw-medium">Adresse Email</label>
            <div class="input-group-custom">
              <mat-icon class="input-icon">email</mat-icon>
              <input type="email" formControlName="email" class="form-control-custom" placeholder="votre.email@exemple.com" />
            </div>
            @if (registerForm.get('email')?.touched && registerForm.get('email')?.invalid) {
              <small class="text-danger mt-1 d-block">Adresse email valide requise</small>
            }
          </div>

          <div class="form-group mb-4">
            <label class="form-label text-light fw-medium">Mot de passe</label>
            <div class="input-group-custom">
              <mat-icon class="input-icon">lock</mat-icon>
              <input [type]="hidePassword() ? 'password' : 'text'" formControlName="password" class="form-control-custom" placeholder="••••••••" />
              <button type="button" class="btn-toggle-pwd" (click)="hidePassword.set(!hidePassword())">
                <mat-icon>{{ hidePassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </div>
            @if (registerForm.get('password')?.touched && registerForm.get('password')?.invalid) {
              <small class="text-danger mt-1 d-block">Mot de passe (minimum 6 caractères)</small>
            }
          </div>

          <button type="submit" class="btn-cinema-gold w-100 py-3 mb-3 fw-bold" [disabled]="registerForm.invalid || isLoading()">
            @if (isLoading()) {
              <mat-spinner diameter="22" color="accent" class="d-inline-block me-2"></mat-spinner>
              <span>Création du compte...</span>
            } @else {
              <mat-icon class="me-2">how_to_reg</mat-icon>
              <span>S'inscrire Maintenant</span>
            }
          </button>

          <div class="text-center mt-3 auth-footer-text">
            <span>Vous avez déjà un compte ?</span>
            <a routerLink="/login" class="auth-link ms-2">Se connecter</a>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .auth-page-container {
      min-height: calc(100vh - 80px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem 1rem;
      background: radial-gradient(circle at center, rgba(230, 57, 70, 0.05) 0%, #f8fafc 80%);
    }

    .auth-card-wrapper {
      width: 100%;
      max-width: 480px;
      background: #ffffff;
      backdrop-filter: blur(20px);
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      padding: 2.5rem;
      box-shadow: 0 20px 50px rgba(15, 23, 42, 0.08), 0 0 30px rgba(230, 57, 70, 0.05);
    }

    .auth-brand-header {
      text-align: center;
      margin-bottom: 2rem;

      .brand-badge {
        width: 56px;
        height: 56px;
        background: linear-gradient(135deg, #e63946, #d90429);
        border-radius: 16px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        margin-bottom: 1rem;
        box-shadow: 0 8px 25px rgba(230, 57, 70, 0.3);

        mat-icon {
          font-size: 30px;
          width: 30px;
          height: 30px;
        }
      }

      h1 {
        font-family: 'Playfair Display', serif;
        font-size: 1.8rem;
        font-weight: 700;
        color: #0f172a;
        margin-bottom: 0.5rem;

        span {
          color: #e63946;
        }
      }

      p {
        font-size: 0.88rem;
        color: #64748b;
        line-height: 1.5;
      }
    }

    .input-group-custom {
      position: relative;
      display: flex;
      align-items: center;

      .input-icon {
        position: absolute;
        left: 14px;
        color: #64748b;
        font-size: 20px;
        width: 20px;
        height: 20px;
      }

      .form-control-custom {
        width: 100%;
        padding: 12px 42px 12px 44px;
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        border-radius: 12px;
        color: #0f172a;
        font-size: 0.95rem;
        transition: all 0.3s ease;

        &:focus {
          outline: none;
          border-color: #e63946;
          box-shadow: 0 0 0 3px rgba(230, 57, 70, 0.15);
          background: #ffffff;
        }

        &::placeholder {
          color: #94a3b8;
        }
      }

      .btn-toggle-pwd {
        position: absolute;
        right: 12px;
        background: transparent;
        border: none;
        color: #64748b;
        cursor: pointer;
        display: flex;
        align-items: center;
        padding: 0;

        mat-icon {
          font-size: 20px;
          width: 20px;
          height: 20px;
        }

        &:hover {
          color: #0f172a;
        }
      }
    }

    .btn-cinema-gold {
      background: linear-gradient(135deg, #e63946, #d90429);
      color: #fff;
      border: none;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
      box-shadow: 0 8px 20px rgba(230, 57, 70, 0.3);
      transition: all 0.3s ease;

      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 12px 25px rgba(230, 57, 70, 0.4);
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }

    .auth-footer-text {
      color: #64748b;
      font-size: 0.9rem;

      .auth-link {
        color: #e63946;
        text-decoration: none;
        font-weight: 600;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private notificationService = inject(NotificationService);

  hidePassword = signal(true);
  isLoading = signal(false);

  registerForm = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit() {
    if (this.registerForm.invalid) return;

    this.isLoading.set(true);
    const { username, email, password } = this.registerForm.value;

    this.authService.register({ username: username!, email: email!, password: password! }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.notificationService.success(`Compte créé avec succès ! Bienvenue ${res.username}`);
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = err.error?.message || "Erreur lors de la création du compte";
        this.notificationService.error(msg);
      }
    });
  }
}
