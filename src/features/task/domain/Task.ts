// src/features/task/domain/Task.ts
export interface Task {
  id: string;
  userId: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  cityName: string;
  imageUrl: string;
  createdAt: string;
}