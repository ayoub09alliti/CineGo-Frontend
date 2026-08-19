import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, map } from 'rxjs';
import { Film } from '../models/film.model';

@Injectable({
  providedIn: 'root'
})
export class FilmService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/films';
  private backendBase = 'http://localhost:8080';

  // Fallback high quality cinema posters matching common/seed titles
  private posterDefaults: Record<string, string> = {
    'pulp fiction': 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=800',
    'inception': 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    'mandabi': 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
    'kill bill': 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800',
    'oppenheimer': 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=800',
    'dune': 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800',
    'interstellar': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800',
    'the dark knight': 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800'
  };

  private mockFilms: Film[] = [
    {
      id: 1,
      titre: 'Pulp Fiction',
      duree: 154,
      annee: 1994,
      genre: { id: 1, libelle: 'Action' },
      nationalite: { id: 2, libelle: 'Américaine' },
      realisateur: { id: 1, nom: 'Tarantino', prenom: 'Quentin', typePersonne: 'REALISATEUR' },
      acteurs: [
        { id: 2, nom: 'DiCaprio', prenom: 'Leonardo', typePersonne: 'ACTEUR' }
      ],
      medias: [
        { id: 1, media: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=800', typeMedia: 'IMAGE' }
      ]
    },
    {
      id: 2,
      titre: 'Inception',
      duree: 148,
      annee: 2010,
      genre: { id: 4, libelle: 'Science-Fiction' },
      nationalite: { id: 2, libelle: 'Américaine' },
      realisateur: { id: 4, nom: 'Lynch', prenom: 'David', typePersonne: 'REALISATEUR' },
      acteurs: [
        { id: 2, nom: 'DiCaprio', prenom: 'Leonardo', typePersonne: 'ACTEUR' }
      ],
      medias: [
        { id: 2, media: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800', typeMedia: 'IMAGE' }
      ]
    },
    {
      id: 3,
      titre: 'Mandabi',
      duree: 90,
      annee: 1968,
      genre: { id: 3, libelle: 'Drame' },
      nationalite: { id: 3, libelle: 'Sénégalaise' },
      realisateur: { id: 3, nom: 'Sembene', prenom: 'Ousmane', typePersonne: 'REALISATEUR' },
      acteurs: [],
      medias: [
        { id: 3, media: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800', typeMedia: 'IMAGE' }
      ]
    },
    {
      id: 4,
      titre: 'Kill Bill',
      duree: 111,
      annee: 2003,
      genre: { id: 1, libelle: 'Action' },
      nationalite: { id: 2, libelle: 'Américaine' },
      realisateur: { id: 1, nom: 'Tarantino', prenom: 'Quentin', typePersonne: 'REALISATEUR' },
      acteurs: [
        { id: 2, nom: 'DiCaprio', prenom: 'Leonardo', typePersonne: 'ACTEUR' }
      ],
      medias: [
        { id: 4, media: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800', typeMedia: 'IMAGE' }
      ]
    }
  ];

  getAll(): Observable<Film[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(res => this.mapFilmsResponse(res)),
      catchError(() => of(this.mockFilms))
    );
  }

  getById(id: number): Observable<Film> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(item => this.normalizeFilm(item)),
      catchError(() => {
        const found = this.mockFilms.find(f => f.id === id);
        return of(found || this.mockFilms[0]);
      })
    );
  }

  resolveMediaUrl(urlOrPath?: string, filmTitle?: string): string {
    if (!urlOrPath) {
      if (filmTitle) {
        const key = filmTitle.toLowerCase().trim();
        for (const [title, img] of Object.entries(this.posterDefaults)) {
          if (key.includes(title)) return img;
        }
      }
      return 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800';
    }

    if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) {
      return urlOrPath;
    }

    if (urlOrPath.startsWith('/uploads/')) {
      return `${this.backendBase}${urlOrPath}`;
    }

    if (urlOrPath.startsWith('uploads/')) {
      return `${this.backendBase}/${urlOrPath}`;
    }

    return `${this.backendBase}/uploads/films/${urlOrPath}`;
  }

  private mapFilmsResponse(res: any): Film[] {
    let rawList: any[] = [];
    if (res?._embedded?.films) {
      rawList = res._embedded.films;
    } else if (res?._embedded?.inlineFilms) {
      rawList = res._embedded.inlineFilms;
    } else if (Array.isArray(res?.content)) {
      rawList = res.content;
    } else if (Array.isArray(res)) {
      rawList = res;
    }

    if (rawList.length === 0) {
      return this.mockFilms;
    }

    return rawList.map(f => this.normalizeFilm(f));
  }

  private normalizeFilm(f: any): Film {
    const id = f.id || this.extractIdFromLinks(f._links);
    const posterUrl = this.resolveMediaUrl(f.photo, f.titre);

    return {
      id: id ? Number(id) : undefined,
      titre: f.titre || 'Film sans titre',
      duree: f.duree || 120,
      annee: f.annee || 2024,
      photo: posterUrl,
      addedDate: f.addedDate,
      genre: f.genre ? { id: f.genre.id, libelle: f.genre.libelle } : undefined,
      nationalite: f.nationalite ? { id: f.nationalite.id, libelle: f.nationalite.libelle } : undefined,
      realisateur: f.realisateur ? {
        id: f.realisateur.id,
        nom: f.realisateur.nom,
        prenom: f.realisateur.prenom,
        typePersonne: f.realisateur.typePersonne || 'REALISATEUR'
      } : undefined,
      acteurs: Array.isArray(f.acteurs) ? f.acteurs.map((a: any) => ({
        id: a.id,
        nom: a.nom,
        prenom: a.prenom,
        typePersonne: a.typePersonne || 'ACTEUR'
      })) : [],
      medias: [{ id: 1, media: posterUrl, typeMedia: 'IMAGE' as const }]
    };
  }

  private extractIdFromLinks(links: any): number | undefined {
    const selfHref = links?.self?.href;
    if (selfHref) {
      const match = selfHref.match(/\/(\d+)(?:\?.*)?$/);
      if (match) return Number(match[1]);
    }
    return undefined;
  }
}

