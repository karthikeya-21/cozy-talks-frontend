export type UserStatus = "Online" | "Offline";
export type RequestStatus = "Pending" | "Approve" | "Reject";
export type NotificationType = "Receive Request" | "Send Request";

export interface ChatUser {
  id: number;
  name: string;
  email: string;
  status: UserStatus;
  lastSeen: string;
  avatarSeed: string;
  avatarColor: string;
  avatarUrl?: string | null;
}

export interface ChatMessage {
  id: number;
  fromUserId: number;
  toUserId: number;
  senderName: string;
  text: string;
  type?: "TEXT" | "IMAGE";
  mediaUrl?: string | null;
  createdAt: string;
}

export interface ChatRequestItem {
  id: number;
  fromUserId: number;
  toUserId: number;
  name: string;
  notificationType: NotificationType;
  status: RequestStatus;
  email?: string;
  avatarUrl?: string | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  avatarSeed: string;
  avatarColor: string;
  avatarUrl?: string | null;
}

export interface AuthState {
  token: string;
  user: AuthUser;
}
