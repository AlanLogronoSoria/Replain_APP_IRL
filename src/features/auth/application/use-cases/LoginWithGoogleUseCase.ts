// src/features/auth/application/use-cases/LoginWithGoogleUseCase.ts
import { User } from '../../domain/entities/User';
import { IAuthRepository } from '../../domain/repositories/IAuthRepository';

export class LoginWithGoogleUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(idToken: string): Promise<User> {
    if (!idToken) throw new Error("Token de Google no proporcionado");
    return await this.authRepository.loginWithGoogle(idToken);
  }
}