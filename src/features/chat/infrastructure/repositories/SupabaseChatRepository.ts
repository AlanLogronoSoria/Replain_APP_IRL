// src/features/chat/infrastructure/repositories/SupabaseChatRepository.ts
import { supabase } from '../../../../shared/infrastructure/supabase/client';
import { Message } from '../../domain/entities/Message';
import { Room } from '../../domain/entities/Room';
import { IChatRepository } from '../../domain/repositories/IChatRepository';

export class SupabaseChatRepository implements IChatRepository {
  
async getMessages(roomId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('room_id', roomId)
    .order('created_at', { ascending: true });

  if (error) throw new Error(`Error: ${error.message}`);

  return (data || []).map((m) => ({
    id: m.id,
    roomId: m.room_id,
    userId: m.sender_id,
    content: m.text,
    text: m.text,
    imageUrl: m.image_url || undefined,
    createdAt: new Date(m.created_at),
    authorUsername: m.author_username || 'Usuario'
  }));
}

  async sendMessage(roomId: string, userId: string, content: string, imageUrl?: string): Promise<Message> {
    const { data, error } = await supabase
      .from('messages')
      .insert([{ room_id: roomId, sender_id: userId, text: content }])
      .select()
      .single();

    if (error) throw new Error(`Error al enviar mensaje: ${error.message}`);

    return {
      id: data.id,
      roomId: data.room_id,
      userId: data.sender_id,
      content: data.text,
      text: data.text,
      imageUrl: imageUrl || undefined,
      createdAt: data.created_at,
      authorUsername: data.author_username || 'Usuario',
    };
  }

  subscribeToMessages(roomId: string, onMessageReceived: (message: Message) => void): () => void {
    const channelId = `room-${roomId}`;
    
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'messages', 
          filter: `room_id=eq.${roomId}` 
        },
        (payload) => {
          const m = payload.new as any;
          onMessageReceived({
            id: m.id,
            roomId: m.room_id,
            userId: m.sender_id,
            content: m.text,
            text: m.text,
            imageUrl: m.image_url || undefined,
            createdAt: m.created_at,
            authorUsername: m.author_username || 'Usuario',
          });
        }
      );

    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log(`🟢 Conectado con éxito al tiempo real de la sala: ${roomId}`);
      }
    });

    return () => {
      console.log(`🔴 Removiendo canal de tiempo real: ${channelId}`);
      supabase.removeChannel(channel);
    };
  }

  async getRooms(userId: string, role: string): Promise<Room[]> {
    const normalizedRole = role?.toLowerCase().trim();

    if (normalizedRole === "cliente" || normalizedRole === "client") {
      const { data, error } = await supabase
        .from("rooms")
        .select("*, products(name)")
        .eq("created_by", userId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching rooms:", error);
        return [];
      }

      return (data || []).map((r: any) => ({
        id: r.id,
        name: r.products?.name || r.name || "",
        productName: r.products?.name || r.product_name || "Sin nombre",
        createdBy: r.created_by,
        createdAt: r.created_at,
        productId: r.product_id
      }));
    } else {
      const { data: myProducts } = await supabase
        .from("products")
        .select("id")
        .eq("seller_id", userId);

      const productIds = myProducts?.map((p) => p.id) || [];

      if (productIds.length === 0) return [];

      const { data, error } = await supabase
        .from("rooms")
        .select("*, products(name)")
        .in("product_id", productIds)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching rooms:", error);
        return [];
      }

      return (data || []).map((r: any) => ({
        id: r.id,
        name: r.products?.name || r.name || "",
        productName: r.products?.name || r.product_name || "Sin nombre",
        createdBy: r.created_by,
        createdAt: r.created_at,
        productId: r.product_id
      }));
    }
  }

  async createRoom(userId: string, productId: string, productName: string): Promise<Room> {
    const { data: existingRoom } = await supabase
      .from('rooms')
      .select('*')
      .eq('created_by', userId)
      .eq('product_id', productId)
      .maybeSingle();

    if (existingRoom) {
      return {
        id: existingRoom.id,
        name: existingRoom.name,
        productName: existingRoom.product_name,
        createdBy: existingRoom.created_by,
        createdAt: existingRoom.created_at,
        productId: existingRoom.product_id
      };
    }

    const { data, error } = await supabase
      .from('rooms')
      .insert([{ 
        created_by: userId, 
        product_id: productId,
        product_name: productName,
        name: productName 
      }])
      .select()
      .single();

    if (error) throw new Error(`Error al crear sala: ${error.message}`);

    return {
      id: data.id,
      name: data.name,
      productName: data.product_name,
      createdBy: data.created_by,
      createdAt: data.created_at,
      productId: data.product_id
    };
  }
}