import { Film } from './film.model';
import { Salle } from './salle.model';

export interface Seance {
  id?: number;
  dateProjection?: string | Date;
  heureDebut?: string | Date;
  heureFin?: string | Date;
  film?: Film;
  salle?: Salle;
}

export interface SeanceDto {
  id?: number;
  dateProjection?: string | Date;
  heureDebut?: string | Date;
  heureFin?: string | Date;
  filmId?: number;
  salleId?: number;
}
