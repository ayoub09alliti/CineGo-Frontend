import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, map } from 'rxjs';
import { Personne, TypePersonne } from '../models/personne.model';

@Injectable({
  providedIn: 'root'
})
export class PersonneService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/personnes';

  private mockPersonnes: Personne[] = [
    {
      id: 1,
      nom: 'Tarantino',
      prenom: 'Quentin',
      typePersonne: 'REALISATEUR',
      dateNaissance: '1963-03-27',
      nationalite: { id: 2, libelle: 'Américaine' }
    },
    {
      id: 2,
      nom: 'DiCaprio',
      prenom: 'Leonardo',
      typePersonne: 'ACTEUR',
      dateNaissance: '1974-11-11',
      nationalite: { id: 2, libelle: 'Américaine' }
    },
    {
      id: 3,
      nom: 'Sembene',
      prenom: 'Ousmane',
      typePersonne: 'REALISATEUR',
      dateNaissance: '1923-01-01',
      nationalite: { id: 3, libelle: 'Sénégalaise' }
    },
    {
      id: 4,
      nom: 'Lynch',
      prenom: 'David',
      typePersonne: 'REALISATEUR',
      dateNaissance: '1946-01-20',
      nationalite: { id: 2, libelle: 'Américaine' }
    }
  ];

  getAll(type?: TypePersonne): Observable<Personne[]> {
    const url = type
      ? `${this.apiUrl}/search/findByTypePersonne?typePersonne=${type}`
      : this.apiUrl;

    return this.http.get<any>(url).pipe(
      map(res => {
        let list: any[] = [];
        if (res?._embedded?.personnes) {
          list = res._embedded.personnes;
        } else if (res?._embedded?.inlinePersonnes) {
          list = res._embedded.inlinePersonnes;
        } else if (Array.isArray(res?.content)) {
          list = res.content;
        } else if (Array.isArray(res)) {
          list = res;
        }

        if (list.length === 0) {
          return type ? this.mockPersonnes.filter(p => p.typePersonne === type) : this.mockPersonnes;
        }

        return list.map(p => ({
          id: p.id || this.extractId(p._links),
          nom: p.nom,
          prenom: p.prenom,
          typePersonne: p.typePersonne,
          photo: p.photo,
          dateNaissance: p.dateNaissance,
          nationalite: p.nationalite
        }));
      }),
      catchError(() => {
        if (type) {
          return of(this.mockPersonnes.filter(p => p.typePersonne === type));
        }
        return of(this.mockPersonnes);
      })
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

