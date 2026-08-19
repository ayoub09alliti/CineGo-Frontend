export interface RatingSummary {
  average: number;
  count: number;
}

export interface FilmRating {
  id?: number;
  filmId: number;
  filmTitle?: string;
  username: string;
  score: number;
  comment?: string;
  createdAt?: string;
}

export interface RatingRequest {
  filmId: number;
  score: number;
  comment?: string;
}
