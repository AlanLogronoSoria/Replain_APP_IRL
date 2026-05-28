import { useAuthStore } from "@features/auth/presentation/store/authStore";
import { GetMessagesUseCase } from "@features/chat/application/use-cases/GetMessagesUseCase";
import { SendMessageUseCase } from "@features/chat/application/use-cases/SendMessageUseCase";
import { SubscribeToRoomUseCase } from "@features/chat/application/use-cases/SubscribeToRoomUseCase";
import { Message } from "@features/chat/domain/entities/Message";
import { showMessageNotification } from "@shared/infrastructure/notifications/NotificationService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { AppwriteChatRepository } from "../../infrastructure/repositories/AppwriteChatRepository";

// Inicialización de la infraestructura
const chatRepo = new AppwriteChatRepository();
const sendMessageUseCase = new SendMessageUseCase(chatRepo);
const getMessagesUseCase = new GetMessagesUseCase(chatRepo);
const subscribeUseCase = new SubscribeToRoomUseCase(chatRepo);

export function useChat(roomId: string) {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const userRef = useRef(user);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // 1. Carga inicial de mensajes
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["messages", roomId],
    queryFn: () => getMessagesUseCase.execute(roomId),
    enabled: !!user && !!roomId,
    staleTime: 1000 * 60, // 1 minuto
  });

  // 2. Suscripción a cambios (Realtime)
  useEffect(() => {
    if (!user || !roomId) return;

    const unsubscribe = subscribeUseCase.execute(roomId, (newMsg: Message) => {
      queryClient.setQueryData(["messages", roomId], (old: Message[] = []) => {
        if (old.some((m) => m.id === newMsg.id)) return old;
        return [...old, newMsg];
      });

      // Notificación si no es el autor
      if (newMsg.userId !== userRef.current?.id) {
        showMessageNotification(roomId, newMsg.authorUsername, newMsg.content);
      }
    });

    return unsubscribe;
  }, [roomId, queryClient, user]);

  // 3. Envío de mensajes con optimización
  const sendMutation = useMutation({
    mutationFn: ({ content, imageUrl }: { content: string; imageUrl?: string }) =>
      sendMessageUseCase.execute(roomId, user!.id, content, imageUrl),

    onMutate: async ({ content, imageUrl }) => {
      await queryClient.cancelQueries({ queryKey: ["messages", roomId] });

  const tempMsg: Message = {
    id: `temp-${Date.now()}`,
    roomId,
    userId: user!.id,

    content, // <- faltaba esto
    text: content,

    imageUrl: imageUrl || '',
    createdAt: new Date(),
    authorUsername: user!.username ?? "Yo",
  };

      queryClient.setQueryData(["messages", roomId], (old: Message[] = []) => [...old, tempMsg]);
      return { tempMsg };
    },

    onSuccess: (realMsg, _, context) => {
      queryClient.setQueryData(["messages", roomId], (old: Message[] = []) => {
        return old.map((m) => (m.id === context?.tempMsg.id ? realMsg : m));
      });
    },

    onError: (_, __, context) => {
      if (context?.tempMsg) {
        queryClient.setQueryData(["messages", roomId], (old: Message[] = []) =>
          old.filter((m) => m.id !== context.tempMsg.id)
        );
      }
    },
  });

  return {
    messages,
    sendMessage: sendMutation.mutate,
    isLoading,
    isSending: sendMutation.isPending,
  };
}