import { Genre } from './genre.model';
import { Nationalite } from './nationalite.model';
import { Personne } from './personne.model';
import { Media } from './media.model';
import { Seance } from './seance.model';

export interface Film {
  id?: number;
  titre: string;
  duree: number;
  annee: number;
  photo?: string;
  addedDate?: string | Date;
  genre?: Genre;
  nationalite?: Nationalite;
  realisateur?: Personne;
  acteurs?: Personne[];
  medias?: Media[];
  seances?: Seance[];
}

export interface FilmDto {
  id?: number;
  titre: string;
  duree: number;
  annee: number;
  genreId?: number;
  nationaliteId?: number;
  realisateurId?: number;
  acteurIds?: number[];
  mediaUrls?: string[];
}
