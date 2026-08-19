import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, map } from 'rxjs';
import { Genre } from '../models/genre.model';

@Injectable({
  providedIn: 'root'
})
export class GenreService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/genres';

  private mockGenres: Genre[] = [
    { id: 1, libelle: 'Action' },
    { id: 2, libelle: 'Comédie' },
    { id: 3, libelle: 'Drame' },
    { id: 4, libelle: 'Science-Fiction' }
  ];

  getAll(): Observable<Genre[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(res => {
        let list: any[] = [];
        if (res?._embedded?.genres) {
          list = res._embedded.genres;
        } else if (Array.isArray(res?.content)) {
          list = res.content;
        } else if (Array.isArray(res)) {
          list = res;
        }

        if (list.length === 0) return this.mockGenres;

        return list.map(g => ({
          id: g.id || this.extractId(g._links),
          libelle: g.libelle
        }));
      }),
      catchError(() => of(this.mockGenres))
    );
  }

  private extractId(links: any): number | undefined {
    const href = links?.self?.href;
    if (href) {
      const match = href.match(/\/(\d+)(?:\?.*)?$/);
      if (match) return Number(match[1]);
    }
    return undefined;
  }
}

