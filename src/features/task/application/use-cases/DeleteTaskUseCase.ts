// src/features/task/application/use-cases/DeleteTaskUseCase.ts
import { ITaskRepository } from '../../domain/repositories/ITaskRepository';

export class DeleteTaskUseCase {
  constructor(private taskRepository: ITaskRepository) {}

  async execute(taskId: string): Promise<void> {
    if (!taskId) throw new Error('ID de tarea no proporcionado.');
    await this.taskRepository.delete(taskId);
  }
}