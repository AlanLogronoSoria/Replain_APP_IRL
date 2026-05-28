// src/features/chat/application/use-cases/SendBotMessageUseCase.ts
import { IChatRepository } from '../../domain/repositories/IChatRepository';
import { GeminiService } from '../../../../shared/infrastructure/ai/GeminiService';

export class SendBotMessageUseCase {
  private BOT_SENDER_ID = 'ai-gemini-bot';

  constructor(
    private chatRepository: IChatRepository,
    private geminiService: GeminiService
  ) {}

  async execute(roomId: string, userMessage: string): Promise<void> {
    try {
      const aiResponseText = await this.geminiService.generateResponse(userMessage);

      await this.chatRepository.sendMessage(
        roomId, 
        this.BOT_SENDER_ID, 
        aiResponseText
      );
    } catch (error) {
      console.error("Error al procesar mensaje con el Bot:", error);
      await this.chatRepository.sendMessage(
        roomId, 
        this.BOT_SENDER_ID, 
        "Lo siento, mis circuitos de IA están saturados en este momento."
      );
    }
  }
}