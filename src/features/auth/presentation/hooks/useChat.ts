/*import { SendBotMessageUseCase } from '@features/chat/application/use-cases/SendBotMessageUseCase';


import { SendMessageUseCase } from '@features/chat/application/use-cases/SendMessageUseCase';
import { Message } from '@features/chat/domain/entities/Message';
import { SupabaseChatRepository } from '@features/chat/infrastructure/repositories/SupabaseChatRepository';
import { GeminiService } from '@shared/infrastructure/ai/GeminiService';
import { useCallback, useEffect, useState } from 'react';

// Inicialización de servicios
const chatRepository = new SupabaseChatRepository();
const sendMessageUseCase = new SendMessageUseCase(chatRepository);
const geminiService = new GeminiService();
const sendBotMessageUseCase = new SendBotMessageUseCase(chatRepository, geminiService);

export const useChat = (roomId: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      const data = await chatRepository.getMessages(roomId);
      setMessages(data);
    } catch (error) {
      console.error('Error cargando mensajes:', error);
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    loadMessages();

    // Se especifica el tipo explícito para newMessage
    const unsubscribe = chatRepository.subscribeToMessages(roomId, (newMessage: Message) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMessage.id)) return prev;
        return [...prev, newMessage];
      });
    });

    return () => unsubscribe();
  }, [roomId, loadMessages]);

  const sendNewMessage = async (senderId: string, text: string) => {
    try {
      await sendMessageUseCase.execute(roomId, senderId, text);
      
// En useChat.ts
    sendBotMessageUseCase.execute(roomId, text).catch((err: unknown) => {
    if (err instanceof Error) {
        console.error('Error:', err.message);
    }
    });
    } catch (error) {
      console.error('Error al enviar el mensaje:', error);
      throw error;
    }
  };

  return { messages, loading, sendNewMessage };
};*/