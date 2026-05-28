import { User } from '../entities/User';

export interface IAuthRepository {
  loginWithEmail(email: string, password: string): Promise<User>;
  registerWithEmail(email: string, password: string, username: string, role: 'cliente' | 'vendedor'): Promise<User>;
  loginWithGoogle(idToken: string): Promise<User>; // NUEVO METODO
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
}