import * as ImagePicker from 'expo-image-picker';
import { supabase } from './client';

export class StorageService {
  private BUCKET_NAME = 'chat-images'; 

  async uploadImage(fileUri: string, userId: string = 'general'): Promise<string> {
    try {
      const response = await fetch(fileUri);
      const blob = await response.blob();

      const fileName = `${userId}/${Date.now()}.jpg`;
      
      const { data, error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .upload(fileName, blob, {
          contentType: 'image/jpeg',
          upsert: true,
        });

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage
        .from(this.BUCKET_NAME)
        .getPublicUrl(fileName);

      return publicUrlData.publicUrl;
    } catch (error: any) {
      console.error("Error en StorageService:", error);
      throw new Error(`Error al subir la imagen: ${error.message}`);
    }
  }
}

const _storageService = new StorageService();

export async function pickAndUploadImage(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
  });

  if (result.canceled || !result.assets[0]) return null;

  return await _storageService.uploadImage(result.assets[0].uri);
}