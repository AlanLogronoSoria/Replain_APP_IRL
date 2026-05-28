// src/features/task/application/use-cases/CreateTaskUseCase.ts
import { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import { Task } from '../../domain/Task';

export class CreateTaskUseCase {
  constructor(private taskRepository: ITaskRepository) {}

  async execute(taskData: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    if (!taskData.name.trim()) throw new Error('El nombre de la tarea es obligatorio.');
    return await this.taskRepository.create(taskData);
  }
}