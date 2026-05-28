// src/features/dishes/domain/IDishRepository.ts
import { Task } from './Task';

export interface IDishRepository {
  create(dish: Omit<Task, 'id'>): Promise<Task>;
  getAllByUser(userId: string): Promise<Task[]>;
  delete(id: string): Promise<void>;
}