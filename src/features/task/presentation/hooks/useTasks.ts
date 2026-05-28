// src/features/task/presentation/hooks/useTasks.ts
import { useCallback, useState } from 'react';
import { CreateTaskUseCase } from '../../application/use-cases/CreateTaskUseCase';
import { DeleteTaskUseCase } from '../../application/use-cases/DeleteTaskUseCase';
import { GetTasksUseCase } from '../../application/use-cases/GetTasksUseCase';
import { Task } from '../../domain/Task';
import { SupabaseTaskRepository } from '../../infrastructure/repositories/SupabaseTaskRepository';

const repository = new SupabaseTaskRepository();
const createTaskUC = new CreateTaskUseCase(repository);
const getTasksUC = new GetTasksUseCase(repository);
const deleteTaskUC = new DeleteTaskUseCase(repository);

export const useTasks = (userId: string) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getTasksUC.execute(userId);
      setTasks(data);
    } catch (err: any) {
      setError(err.message || 'Error al cargar las tareas');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const addTask = async (name: string, description: string, lat: number, lon: number, city: string, image: string) => {
    setLoading(true);
    setError(null);
    try {
      const created = await createTaskUC.execute({
        userId,
        name,
        description,
        latitude: lat,
        longitude: lon,
        cityName: city,
        imageUrl: image,
      });
      setTasks((prev) => [created, ...prev]);
    } catch (err: any) {
      setError(err.message || 'Error al añadir la tarea');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeTask = async (taskId: string) => {
    setError(null);
    try {
      await deleteTaskUC.execute(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err: any) {
      setError(err.message || 'Error al eliminar la tarea');
      throw err;
    }
  };

  return { tasks, loading, error, fetchTasks, addTask, removeTask };
};