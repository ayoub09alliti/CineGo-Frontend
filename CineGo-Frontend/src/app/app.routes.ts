import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { FilmListComponent } from './features/films/film-list/film-list.component';
import { SeancesComponent } from './features/seances/seances.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { MyReservationsComponent } from './features/reservations/my-reservations.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public Routes (VISITEUR / All)
  { path: '', component: HomeComponent },
  { path: 'films', component: FilmListComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // Authenticated User Routes (USER & ADMIN)
  { path: 'seances', component: SeancesComponent, canActivate: [authGuard] },
  { path: 'mis-reservas', component: MyReservationsComponent, canActivate: [authGuard] },

  // Fallback
  { path: '**', redirectTo: '' }
];
