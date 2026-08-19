export type TypeMedia = 'IMAGE' | 'VIDEO' | 'DOCUMENT';

export interface Media {
  id?: number;
  media: string;
  typeMedia?: TypeMedia;
  addedDate?: string | Date;
}
