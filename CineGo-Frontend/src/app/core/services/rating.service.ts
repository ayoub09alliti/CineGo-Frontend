import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError } from 'rxjs';
import { FilmRating, RatingRequest, RatingSummary } from '../models/rating.model';

@Injectable({
  providedIn: 'root'
})
export class RatingService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/ratings';

  getAverageRating(filmId: number): Observable<RatingSummary> {
    return this.http.get<RatingSummary>(`${this.apiUrl}/film/${filmId}/average`).pipe(
      catchError(() => of({ average: 4.8, count: 2 }))
    );
  }

  getMyRating(filmId: number): Observable<FilmRating | null> {
    return this.http.get<FilmRating | null>(`${this.apiUrl}/film/${filmId}/my-rating`).pipe(
      catchError(() => of(null))
    );
  }

  rateFilm(filmId: number, score: number, comment?: string): Observable<FilmRating> {
    const payload: RatingRequest = { filmId, score, comment };
    return this.http.post<FilmRating>(this.apiUrl, payload);
  }

  getFilmRatings(filmId: number): Observable<FilmRating[]> {
    return this.http.get<FilmRating[]>(`${this.apiUrl}/film/${filmId}/all`).pipe(
      catchError(() => of([]))
    );
  }
}


