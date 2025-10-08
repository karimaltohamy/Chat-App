export interface ChatRoom {
  id: string;
  title: string;
  description: string;
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatRoomForm {
  title: string;
  description: string;
  isPrivate: boolean;
}
export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string;
  userName: string;
  emoji: string;
  created_at: string;
}

export interface Message {
  $id: string;
  id?: string;
  created_at: string;
  $createdAt: string;
  $updatedAt: string;
  $collectionId?: string;
  $databaseId?: string;
  $permissions?: any[];
  content: string;
  senderId: string;
  senderName: string;
  senderPhoto: string;
  chatRoomId: string;
  imageUrl?: string;
  messageType: 'text' | 'image';
  replyToId?: string;
  replyToContent?: string;
  replyToSenderName?: string;
  reactions?: MessageReaction[];
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  imageUrl: string;
}

export interface ReadReceipt {
  id: string;
  messageId: string;
  userId: string;
  userName: string;
  readAt: string;
}

export interface TypingIndicator {
  userId: string;
  userName: string;
  chatRoomId: string;
}

