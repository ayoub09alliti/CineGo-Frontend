import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FilmService } from '../../../core/services/film.service';
import { GenreService } from '../../../core/services/genre.service';
import { Film } from '../../../core/models/film.model';
import { Genre } from '../../../core/models/genre.model';
import { FilmDetailDialogComponent } from '../film-detail-dialog/film-detail-dialog.component';
import { AuthService } from '../../../core/services/auth.service';
import { BookingDialogComponent } from '../../../shared/components/booking-dialog/booking-dialog.component';

@Component({
  selector: 'app-film-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, MatDialogModule],
  templateUrl: './film-list.component.html',
  styleUrls: ['./film-list.component.scss']
})
export class FilmListComponent implements OnInit {
  authService = inject(AuthService);
  private filmService = inject(FilmService);
  private genreService = inject(GenreService);
  private dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);

  films = signal<Film[]>([]);
  genres = signal<Genre[]>([]);

  searchQuery = signal<string>('');
  selectedGenreId = signal<number | null>(null);
  viewMode = signal<'grid' | 'table'>('grid');

  filteredFilms = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const gId = this.selectedGenreId();

    return this.films().filter(f => {
      const matchesQuery = !q || f.titre.toLowerCase().includes(q) ||
        (f.realisateur && `${f.realisateur.prenom} ${f.realisateur.nom}`.toLowerCase().includes(q));
      const matchesGenre = !gId || f.genre?.id === gId;
      return matchesQuery && matchesGenre;
    });
  });

  ngOnInit(): void {
    this.loadFilms();
    this.loadGenres();

    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.searchQuery.set(params['search']);
      }
    });
  }

  loadFilms(): void {
    this.filmService.getAll().subscribe(data => this.films.set(data));
  }

  loadGenres(): void {
    this.genreService.getAll().subscribe(data => this.genres.set(data));
  }

  openDetailDialog(film: Film): void {
    this.dialog.open(FilmDetailDialogComponent, {
      width: '750px',
      maxWidth: '95vw',
      data: film
    });
  }

  openBooking(film: Film): void {
    this.dialog.open(BookingDialogComponent, {
      width: '620px',
      maxWidth: '95vw',
      data: { filmId: film.id }
    });
  }
}
