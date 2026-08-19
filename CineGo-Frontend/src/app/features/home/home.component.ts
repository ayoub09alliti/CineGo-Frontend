import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { FilmService } from '../../core/services/film.service';
import { SeanceService } from '../../core/services/seance.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { Film } from '../../core/models/film.model';
import { Seance } from '../../core/models/seance.model';
import { DashboardStats } from '../../core/models/stats.model';
import { BookingDialogComponent } from '../../shared/components/booking-dialog/booking-dialog.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  private filmService = inject(FilmService);
  private seanceService = inject(SeanceService);
  private dashboardService = inject(DashboardService);
  private dialog = inject(MatDialog);

  featuredFilms = signal<Film[]>([]);
  todaySeances = signal<Seance[]>([]);
  stats = signal<DashboardStats | null>(null);

  heroFilm = signal<Film | null>(null);

  ngOnInit(): void {
    this.filmService.getAll().subscribe(films => {
      this.featuredFilms.set(films);
      if (films.length > 0) {
        this.heroFilm.set(films[0]);
      }
    });

    this.seanceService.getAll().subscribe(seances => {
      this.todaySeances.set(seances.slice(0, 4));
    });

    this.dashboardService.getStats().subscribe(stats => {
      this.stats.set(stats);
    });
  }

  setHeroFilm(film: Film): void {
    this.heroFilm.set(film);
  }

  openBooking(film?: Film, seance?: Seance): void {
    this.dialog.open(BookingDialogComponent, {
      width: '620px',
      maxWidth: '95vw',
      data: {
        filmId: film?.id || seance?.film?.id,
        seanceId: seance?.id
      }
    });
  }
}
