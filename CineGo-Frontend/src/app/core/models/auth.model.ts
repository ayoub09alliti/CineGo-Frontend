import { Role } from './user.model';

export interface AuthResponse {
  token: string;
  id: number;
  username: string;
  email: string;
  role: Role;
}
