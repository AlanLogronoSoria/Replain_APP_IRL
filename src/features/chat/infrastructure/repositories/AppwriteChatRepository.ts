// src/features/chat/infrastructure/repositories/AppwriteChatRepository.ts
import { Client, Databases, ID, Query } from 'react-native-appwrite';
import { Message } from '../../domain/entities/Message';
import { Room } from '../../domain/entities/Room';
import { IChatRepository } from '../../domain/repositories/IChatRepository';

// 1. Configuración del cliente de Appwrite
const client = new Client()
  .setEndpoint('https://cloud.appwrite.io/v1') 
  .setProject('6a1724a8002b65b3cfb2');

const databases = new Databases(client);
const DATABASE_ID = '6a1725b000103a08bc18';
const COLLECTION_ID = '25b000103a08bc18';

export class AppwriteChatRepository implements IChatRepository {
  
  // 2. Método para enviar mensaje
  async sendMessage(roomId: string, userId: string, content: string, imageUrl?: string): Promise<Message> {
    const document = await databases.createDocument(
      DATABASE_ID,
      COLLECTION_ID,
      ID.unique(),
      {
        room_id: roomId,
        user_id: userId,
        content: content,
        author_username: 'Usuario',
        image_url: imageUrl || '',
      }
    );

    return {
      id: document.$id,
      roomId: document.room_id,
      userId: document.user_id,
      content: document.content,
      text: document.content,
      imageUrl: document.image_url,
      createdAt: new Date(document.$createdAt),
      authorUsername: document.author_username,
    };
  }

  // 3. Método para obtener historial
  async getMessages(roomId: string): Promise<Message[]> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      COLLECTION_ID,
      [Query.equal('room_id', roomId), Query.orderAsc('$createdAt')]
    );

    return response.documents.map((doc: any) => ({
      id: doc.$id,
      roomId: doc.room_id,
      userId: doc.user_id,
      content: doc.content,
      text: doc.content,
      imageUrl: doc.image_url,
      createdAt: new Date(doc.$createdAt),
      authorUsername: doc.author_username,
    }));
  }

  // 4. Método de Suscripción (Realtime)
  subscribeToMessages(roomId: string, onMessageReceived: (message: Message) => void): () => void {
    const channel = `databases.${DATABASE_ID}.collections.${COLLECTION_ID}.documents`;

    const unsubscribe = client.subscribe(channel, (response: any) => {
      // Filtrar eventos de creación de documentos
      if (response.events.some((e: string) => e.includes('.create'))) {
        const payload = response.payload as any;

        if (payload.room_id === roomId) {
          const domainMessage: Message = {
            id: payload.$id,
            roomId: payload.room_id,
            userId: payload.user_id,
            content: payload.content,
            text: payload.content,
            imageUrl: payload.image_url || '',
            createdAt: new Date(payload.$createdAt),
            authorUsername: payload.author_username || 'Usuario',
          };
          onMessageReceived(domainMessage);
        }
      }
    });

    return unsubscribe;
  }

  // 5. Métodos extra para cumplir estrictamente con la interfaz IChatRepository
  async getRooms(userId: string, role: string): Promise<Room[]> {
    // Como el chat funciona con salas creadas en Supabase, Appwrite no necesita 
    // listar las salas, pero debe existir la función para no romper el contrato.
    return []; 
  }

  async createRoom(userId: string, productId: string, productName: string): Promise<Room> {
    // Función de respaldo para cumplir con la interfaz
    return {
      id: ID.unique(),
      name: productName,
      productName: productName,
      createdBy: userId,
      createdAt: new Date().toISOString(),
      productId: productId
    };
  }
}