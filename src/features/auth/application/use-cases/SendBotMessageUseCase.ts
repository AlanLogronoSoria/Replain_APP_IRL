// src/features/chat/application/use-cases/SendBotMessageUseCase.ts
import { IChatRepository } from '@/src/features/chat/domain/repositories/IChatRepository';
import { GeminiService } from '../../../../shared/infrastructure/ai/GeminiService';

export class SendBotMessageUseCase {
  private BOT_SENDER_ID = 'ai-gemini-bot'; // ID ficticio para identificar a la IA

  constructor(
    private chatRepository: IChatRepository,
    private geminiService: GeminiService
  ) {}

  async execute(roomId: string, userMessage: string): Promise<void> {
    try {
      // 1. Pedimos a la IA que genere una respuesta basada en lo que dijo el usuario
      const aiResponseText = await this.geminiService.generateResponse(userMessage);

      // 2. Guardamos la respuesta de la IA en la base de datos (Supabase o Appwrite)
      await this.chatRepository.sendMessage(
        roomId, 
        this.BOT_SENDER_ID, 
        aiResponseText
      );
    } catch (error) {
      console.error("Error al procesar mensaje con el Bot:", error);
      // Fallback amigable si la API de Google falla
      await this.chatRepository.sendMessage(
        roomId, 
        this.BOT_SENDER_ID, 
        "Lo siento, mis circuitos de IA están saturados en este momento."
      );
    }
  }
}