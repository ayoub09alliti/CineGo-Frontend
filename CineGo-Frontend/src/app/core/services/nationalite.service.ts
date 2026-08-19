import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, map } from 'rxjs';
import { Nationalite } from '../models/nationalite.model';

@Injectable({
  providedIn: 'root'
})
export class NationaliteService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/nationalites';

  private mockNationalites: Nationalite[] = [
    { id: 1, libelle: 'Française' },
    { id: 2, libelle: 'Américaine' },
    { id: 3, libelle: 'Sénégalaise' }
  ];

  getAll(): Observable<Nationalite[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(res => {
        let list: any[] = [];
        if (res?._embedded?.nationalites) {
          list = res._embedded.nationalites;
        } else if (Array.isArray(res?.content)) {
          list = res.content;
        } else if (Array.isArray(res)) {
          list = res;
        }

        if (list.length === 0) return this.mockNationalites;

        return list.map(n => ({
          id: n.id || this.extractId(n._links),
          libelle: n.libelle
        }));
      }),
      catchError(() => of(this.mockNationalites))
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

