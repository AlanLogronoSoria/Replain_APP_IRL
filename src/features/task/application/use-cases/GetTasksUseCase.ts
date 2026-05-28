// src/features/task/application/use-cases/GetTasksUseCase.ts
import { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import { Task } from '../../domain/Task';

export class GetTasksUseCase {
  constructor(private taskRepository: ITaskRepository) {}

  async execute(userId: string): Promise<Task[]> {
    if (!userId) throw new Error('ID de usuario no proporcionado.');
    return await this.taskRepository.getAllByUser(userId);
  }
}