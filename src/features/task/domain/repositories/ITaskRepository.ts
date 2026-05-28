// src/features/task/domain/repositories/ITaskRepository.ts
import { Task } from '../Task';

export interface ITaskRepository {
  create(task: Omit<Task, 'id' | 'createdAt'>): Promise<Task>;
  getAllByUser(userId: string): Promise<Task[]>;
  delete(id: string): Promise<void>;
}