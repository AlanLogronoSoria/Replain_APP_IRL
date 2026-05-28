// src/features/task/infrastructure/repositories/SupabaseTaskRepository.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../../../shared/infrastructure/supabase/client';
import { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import { Task } from '../../domain/Task';

export class SupabaseTaskRepository implements ITaskRepository {
  private LOCAL_CACHE_PREFIX = '@tasks_cache_';

  async create(task: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    // 1. Persistencia remota en la tabla 'tasks'
    const { data, error } = await supabase
      .from('tasks')
      .insert([{
        user_id: task.userId,
        name: task.name,
        description: task.description,
        latitude: task.latitude,
        longitude: task.longitude,
        city_name: task.cityName,
        image_url: task.imageUrl
      }])
      .select()
      .single();

    if (error) throw new Error(error.message);

    const newTask: Task = {
      id: data.id,
      userId: data.user_id,
      name: data.name,
      description: data.description,
      latitude: data.latitude,
      longitude: data.longitude,
      cityName: data.city_name,
      imageUrl: data.image_url,
      createdAt: data.created_at
    };

    // 2. Sincronización en caché local
    await this.syncLocalCache(newTask.userId);
    return newTask;
  }

  async getAllByUser(userId: string): Promise<Task[]> {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const remoteTasks: Task[] = data.map(item => ({
        id: item.id,
        userId: item.user_id,
        name: item.name,
        description: item.description,
        latitude: item.latitude,
        longitude: item.longitude,
        cityName: item.city_name,
        imageUrl: item.image_url,
        createdAt: item.created_at
      }));

      // Guardar copia local offline
      await AsyncStorage.setItem(`${this.LOCAL_CACHE_PREFIX}${userId}`, JSON.stringify(remoteTasks));
      return remoteTasks;
    } catch (e) {
      // Fallback local en caso de desconexión de red
      const localData = await AsyncStorage.getItem(`${this.LOCAL_CACHE_PREFIX}${userId}`);
      return localData ? JSON.parse(localData) : [];
    }
  }

  async delete(id: string): Promise<void> {
    // Obtener userId antes de borrar para actualizar la caché local
    const { data: currentTask } = await supabase.from('tasks').select('user_id').eq('id', id).single();
    
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) throw new Error(error.message);

    if (currentTask?.user_id) {
      await this.syncLocalCache(currentTask.user_id);
    }
  }

  private async syncLocalCache(userId: string): Promise<void> {
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
      
    if (data) {
      const tasks: Task[] = data.map(item => ({
        id: item.id,
        userId: item.user_id,
        name: item.name,
        description: item.description,
        latitude: item.latitude,
        longitude: item.longitude,
        cityName: item.city_name,
        imageUrl: item.image_url,
        createdAt: item.created_at
      }));
      await AsyncStorage.setItem(`${this.LOCAL_CACHE_PREFIX}${userId}`, JSON.stringify(tasks));
    }
  }
}