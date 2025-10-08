import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";
import { ChatRoom, ChatRoomForm, Message, MessageReaction } from "./utils/types";

const supabaseUrl = "https://vxhxstvayhegaftdqqwt.supabase.co";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey!);

// create chat room
export async function createChatRoom(room: ChatRoomForm) {
  const { data, error } = await supabase
    .from("chatrooms")
    .insert({
      title: room.title,
      description: room.description,
      isPrivate: room.isPrivate,
    })
    .select()
    .single();

  if (error) throw error;
  return data as ChatRoom;
}

export async function getAllChatRooms() {
  const { data, error } = await supabase

    .from("chatrooms")
    .select("*")
    .order("created_at", { ascending: false }); // newest first

  if (error) throw error;
  return data as ChatRoom[];
}

// get chat room by id
export async function getChatRoom(chatRoomId: string) {
  const { data, error } = await supabase
    .from("chatrooms")
    .select("*")
    .eq("id", chatRoomId)
    .single();

  if (error) throw error;
  return data as ChatRoom;
}

// send message to chat room
export interface MessageBody {
  content: string;
  senderId: string;
  senderName: string;
  senderPhoto?: string;
  chatRoomId: string;
  imageUrl?: string;
  messageType: 'text' | 'image';
  replyToId?: string;
  replyToContent?: string;
  replyToSenderName?: string;
}

export async function uploadImage(uri: string, fileName: string): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();

  const { data, error } = await supabase.storage
    .from('chat-images')
    .upload(`${Date.now()}-${fileName}`, blob, {
      cacheControl: '3600',
      upsert: false,
      contentType: 'image/jpeg'
    });

  if (error) {
    console.error('Storage error:', error);
    throw error;
  }
  
  const { data: { publicUrl } } = supabase.storage
    .from('chat-images')
    .getPublicUrl(data.path);
    
  return publicUrl;
}

export async function sendMessage(message: MessageBody) {
  const { data, error } = await supabase
    .from("messages")
    .insert({
      content: message.content,
      senderId: message.senderId,
      senderName: message.senderName,
      senderPhoto: message.senderPhoto,
      chatRoomId: message.chatRoomId,
      imageUrl: message.imageUrl,
      messageType: message.messageType,
      replyToId: message.replyToId,
      replyToContent: message.replyToContent,
      replyToSenderName: message.replyToSenderName,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Message;
}

// get chat room by id
export async function getMessages(chatRoomId: string) {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("chatRoomId", chatRoomId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data as Message[];
}

// Real-Time Message Subscriptions
export function subscribeToMessages(
  chatRoomId: string,
  callback: (msg: Message) => void
) {
  const channel = supabase
    .channel("chat-room-" + chatRoomId)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `chatRoomId=eq.${chatRoomId}`,
      },
      (payload) => {
        callback(payload.new as Message);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

// Message Reactions
export async function addReaction(
  messageId: string,
  userId: string,
  userName: string,
  emoji: string
) {
  const { data, error } = await supabase
    .from("message_reactions")
    .insert({
      messageId,
      userId,
      userName,
      emoji,
    })
    .select()
    .single();

  if (error) throw error;
  return data as MessageReaction;
}

export async function removeReaction(reactionId: string) {
  const { error } = await supabase
    .from("message_reactions")
    .delete()
    .eq("id", reactionId);

  if (error) throw error;
}

export async function getMessageReactions(messageId: string) {
  const { data, error } = await supabase
    .from("message_reactions")
    .select("*")
    .eq("messageId", messageId);

  if (error) throw error;
  return data as MessageReaction[];
}

// Subscribe to reactions
export function subscribeToReactions(
  messageId: string,
  onInsert: (reaction: MessageReaction) => void,
  onDelete: (reactionId: string) => void
) {
  const channel = supabase
    .channel("reactions-" + messageId)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "message_reactions",
        filter: `messageId=eq.${messageId}`,
      },
      (payload) => {
        onInsert(payload.new as MessageReaction);
      }
    )
    .on(
      "postgres_changes",
      {
        event: "DELETE",
        schema: "public",
        table: "message_reactions",
        filter: `messageId=eq.${messageId}`,
      },
      (payload) => {
        onDelete((payload.old as any).id);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
