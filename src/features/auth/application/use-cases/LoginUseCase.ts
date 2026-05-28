// src/features/auth/application/use-cases/LoginUseCase.ts
import { User } from '../../domain/entities/User';
import { IAuthRepository } from '../../domain/repositories/IAuthRepository';

export class LoginUseCase {
  // El uso de 'private' aquí es crucial: le dice a TypeScript que cree automáticamente la propiedad this.authRepository
  constructor(private authRepository: IAuthRepository) {}

  async execute(email: string, pass: string): Promise<User> {
    if (!email || !pass) {
      throw new Error('El correo y la contraseña son obligatorios.');
    }
    // Llama al método definido en tu interfaz IAuthRepository
    return await this.authRepository.loginWithEmail(email, pass);
  }
}