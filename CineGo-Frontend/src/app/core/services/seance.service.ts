import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, forkJoin, catchError, map, switchMap } from 'rxjs';
import { Seance } from '../models/seance.model';
import { FilmService } from './film.service';
import { SalleService } from './salle.service';

@Injectable({
  providedIn: 'root'
})
export class SeanceService {
  private http = inject(HttpClient);
  private filmService = inject(FilmService);
  private salleService = inject(SalleService);
  private apiUrl = 'http://localhost:8080/api/seances';

  private mockSeances: Seance[] = [
    {
      id: 1,
      dateProjection: '2026-08-20',
      heureDebut: '14:00',
      heureFin: '16:30',
      film: {
        id: 1,
        titre: 'Pulp Fiction',
        duree: 154,
        annee: 1994,
        genre: { libelle: 'Action' },
        medias: [{ id: 1, media: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=800', typeMedia: 'IMAGE' }]
      },
      salle: { id: 1, numero: 1, capacite: 120 }
    },
    {
      id: 2,
      dateProjection: '2026-08-20',
      heureDebut: '18:00',
      heureFin: '20:30',
      film: {
        id: 2,
        titre: 'Inception',
        duree: 148,
        annee: 2010,
        genre: { libelle: 'Science-Fiction' },
        medias: [{ id: 2, media: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800', typeMedia: 'IMAGE' }]
      },
      salle: { id: 1, numero: 1, capacite: 120 }
    },
    {
      id: 3,
      dateProjection: '2026-08-21',
      heureDebut: '15:00',
      heureFin: '17:00',
      film: {
        id: 3,
        titre: 'Mandabi',
        duree: 90,
        annee: 1968,
        genre: { libelle: 'Drame' },
        medias: [{ id: 3, media: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800', typeMedia: 'IMAGE' }]
      },
      salle: { id: 2, numero: 2, capacite: 80 }
    }
  ];

  getAll(): Observable<Seance[]> {
    return forkJoin({
      seancesRes: this.http.get<any>(this.apiUrl).pipe(catchError(() => of(null))),
      films: this.filmService.getAll(),
      salles: this.salleService.getAll()
    }).pipe(
      map(({ seancesRes, films, salles }) => {
        if (!seancesRes) return this.mockSeances;

        let rawList: any[] = [];
        if (seancesRes?._embedded?.seances) {
          rawList = seancesRes._embedded.seances;
        } else if (Array.isArray(seancesRes?.content)) {
          rawList = seancesRes.content;
        } else if (Array.isArray(seancesRes)) {
          rawList = seancesRes;
        }

        if (rawList.length === 0) return this.mockSeances;

        const filmMap = new Map(films.map(f => [f.id, f]));
        const salleMap = new Map(salles.map(s => [s.id, s]));

        return rawList.map((sc, index) => {
          const id = sc.id || this.extractId(sc._links);
          const filmId = sc.film?.id || this.extractLinkedId(sc._links?.film?.href) || ((index % films.length) + 1);
          const salleId = sc.salle?.id || this.extractLinkedId(sc._links?.salle?.href) || ((index % salles.length) + 1);

          const matchedFilm = filmMap.get(filmId) || sc.film || films[0] || this.mockSeances[0].film;
          const matchedSalle = salleMap.get(salleId) || sc.salle || salles[0] || this.mockSeances[0].salle;

          return {
            id: id ? Number(id) : index + 1,
            dateProjection: this.formatDate(sc.dateProjection),
            heureDebut: this.formatTime(sc.heureDebut),
            heureFin: this.formatTime(sc.heureFin),
            film: matchedFilm,
            salle: matchedSalle
          };
        });
      }),
      catchError(() => of(this.mockSeances))
    );
  }

  private formatDate(dateVal: any): string {
    if (!dateVal) return new Date().toISOString().split('T')[0];
    if (typeof dateVal === 'string') {
      return dateVal.includes('T') ? dateVal.split('T')[0] : dateVal;
    }
    return new Date(dateVal).toISOString().split('T')[0];
  }

  private formatTime(timeVal: any): string {
    if (!timeVal) return '18:00';
    if (typeof timeVal === 'string') {
      if (timeVal.includes('T')) {
        const timePart = timeVal.split('T')[1];
        return timePart.substring(0, 5);
      }
      return timeVal.substring(0, 5);
    }
    return '18:00';
  }

  private extractId(links: any): number | undefined {
    const href = links?.self?.href;
    if (href) {
      const match = href.match(/\/(\d+)(?:\?.*)?$/);
      if (match) return Number(match[1]);
    }
    return undefined;
  }

  private extractLinkedId(href?: string): number | undefined {
    if (!href) return undefined;
    const match = href.match(/\/(\d+)(?:\?.*)?$/);
    return match ? Number(match[1]) : undefined;
  }
}

