import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, map } from 'rxjs';
import { Salle } from '../models/salle.model';

@Injectable({
  providedIn: 'root'
})
export class SalleService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/salles';

  private mockSalles: Salle[] = [
    { id: 1, numero: 1, capacite: 120 },
    { id: 2, numero: 2, capacite: 80 }
  ];

  getAll(): Observable<Salle[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(res => {
        let list: any[] = [];
        if (res?._embedded?.salles) {
          list = res._embedded.salles;
        } else if (Array.isArray(res?.content)) {
          list = res.content;
        } else if (Array.isArray(res)) {
          list = res;
        }

        if (list.length === 0) return this.mockSalles;

        return list.map(s => ({
          id: s.id || this.extractId(s._links),
          numero: s.numero,
          capacite: s.capacite
        }));
      }),
      catchError(() => of(this.mockSalles))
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

