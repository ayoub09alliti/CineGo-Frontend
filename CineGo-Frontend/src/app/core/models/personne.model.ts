import { Nationalite } from './nationalite.model';

export type TypePersonne = 'ACTEUR' | 'REALISATEUR';

export interface Personne {
  id?: number;
  nom: string;
  prenom: string;
  photo?: string;
  dateNaissance?: string | Date;
  typePersonne: TypePersonne;
  addedDate?: string | Date;
  nationalite?: Nationalite;
}
