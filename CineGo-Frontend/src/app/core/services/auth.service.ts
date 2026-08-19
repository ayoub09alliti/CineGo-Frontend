import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { User, Role } from '../models/user.model';
import { AuthResponse } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private authApi = 'http://localhost:8080/api/auth';

  private currentUserSignal = signal<User | null>(this.getStoredUser());

  currentUser = this.currentUserSignal.asReadonly();
  role = computed<Role | 'VISITEUR'>(() => this.currentUserSignal() ? 'USER' : 'VISITEUR');
  isLoggedIn = computed<boolean>(() => this.currentUserSignal() !== null);
  isAdmin = computed<boolean>(() => false); // Admin management is handled exclusively via backend Thymeleaf
  isUser = computed<boolean>(() => this.currentUserSignal() !== null);

  private getStoredUser(): User | null {
    try {
      const stored = localStorage.getItem('ecine_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem('ecine_token');
  }

  login(credentials: { username: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.authApi}/login`, credentials).pipe(
      tap((res) => {
        if (res && res.token) {
          localStorage.setItem('ecine_token', res.token);
          const user: User = {
            id: res.id,
            username: res.username,
            email: res.email,
            role: 'USER'
          };
          localStorage.setItem('ecine_user', JSON.stringify(user));
          this.currentUserSignal.set(user);
        }
      })
    );
  }

  register(data: { username: string; email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.authApi}/register`, data).pipe(
      tap((res) => {
        if (res && res.token) {
          localStorage.setItem('ecine_token', res.token);
          const user: User = {
            id: res.id,
            username: res.username,
            email: res.email,
            role: 'USER'
          };
          localStorage.setItem('ecine_user', JSON.stringify(user));
          this.currentUserSignal.set(user);
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('ecine_token');
    localStorage.removeItem('ecine_user');
    this.currentUserSignal.set(null);
    this.router.navigate(['/']);
  }
}


