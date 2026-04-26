import type { ApiChatRequestItem, ApiMessage, ApiUser } from "@/lib/api";
import { formatPresence, getAvatarColor, getAvatarSeed } from "@/lib/avatar";
import type { AuthUser, ChatMessage, ChatRequestItem, ChatUser } from "@/lib/types";

export function mapApiUserToAuthUser(user: ApiUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl ?? null,
    avatarSeed: getAvatarSeed(user.name),
    avatarColor: getAvatarColor(user.id),
  };
}

export function mapApiUserToChatUser(user: ApiUser): ChatUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl ?? null,
    avatarSeed: getAvatarSeed(user.name),
    avatarColor: getAvatarColor(user.id),
    status: user.status === "ONLINE" ? "Online" : "Offline",
    lastSeen: formatPresence(user.status, user.lastSeenAt),
  };
}

export function mapApiRequestToChatRequest(item: ApiChatRequestItem): ChatRequestItem {
  return {
    id: item.id,
    fromUserId: item.fromUserId,
    toUserId: item.toUserId,
    name: item.user.name,
    email: item.user.email,
    avatarUrl: item.user.avatarUrl ?? null,
    notificationType: item.notificationType,
    status:
      item.status === "APPROVED"
        ? "Approve"
        : item.status === "REJECTED"
          ? "Reject"
          : "Pending",
  };
}

export function mapApiMessageToChatMessage(message: ApiMessage): ChatMessage {
  return {
    id: message.id,
    fromUserId: message.fromUserId,
    toUserId: message.toUserId,
    senderName: message.senderName,
    text: message.content,
    type: message.type,
    mediaUrl: message.mediaUrl ?? null,
    createdAt: message.createdAt,
  };
}
