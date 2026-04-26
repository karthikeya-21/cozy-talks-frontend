export interface ApiUser {
  id: number;
  name: string;
  email: string;
  avatarUrl?: string | null;
  status?: "ONLINE" | "OFFLINE";
  lastSeenAt?: string | null;
}

export interface ApiAuthResponse {
  accessToken: string;
  user: ApiUser;
}

export interface ApiChatRequestItem {
  id: number;
  fromUserId: number;
  toUserId: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  notificationType: "Receive Request" | "Send Request";
  user: ApiUser;
}

export interface ApiMessage {
  id: number;
  fromUserId: number;
  toUserId: number;
  senderName: string;
  content: string;
  type: "TEXT" | "IMAGE";
  mediaUrl?: string | null;
  createdAt: string;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3001";
export const apiBaseUrl = `${backendUrl}/api`;
export const socketBaseUrl = backendUrl;

async function apiFetch<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json") ? await response.json() : null;

  if (!response.ok) {
    const message =
      (payload && typeof payload.message === "string" && payload.message) ||
      (Array.isArray(payload?.message) ? payload.message.join(", ") : null) ||
      "Something went wrong while talking to the backend.";

    throw new ApiError(message, response.status);
  }

  return payload as T;
}

export const api = {
  register: (body: { name: string; email: string; password: string; avatarUrl?: string }) =>
    apiFetch<ApiAuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (body: { email: string; password: string }) =>
    apiFetch<ApiAuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  me: (token: string) => apiFetch<ApiUser>("/auth/me", {}, token),
  updateMe: (token: string, body: { name?: string; email?: string; avatarUrl?: string | null }) =>
    apiFetch<ApiUser>(
      "/auth/me",
      {
        method: "PATCH",
        body: JSON.stringify(body),
      },
      token,
    ),
  updatePassword: (token: string, body: { currentPassword: string; newPassword: string }) =>
    apiFetch<{ success: boolean }>(
      "/auth/me/password",
      {
        method: "PUT",
        body: JSON.stringify(body),
      },
      token,
    ),
  deleteAccount: (token: string, password: string) =>
    apiFetch<{ success: boolean }>(
      "/auth/me",
      {
        method: "DELETE",
        body: JSON.stringify({ password }),
      },
      token,
    ),
  discoverUsers: (token: string, query?: string) =>
    apiFetch<ApiUser[]>(`/users/discover${query ? `?query=${encodeURIComponent(query)}` : ""}`, {}, token),
  getConnections: (token: string) => apiFetch<ApiUser[]>("/users/connections", {}, token),
  getChatRequests: (token: string) => apiFetch<ApiChatRequestItem[]>("/chat-requests", {}, token),
  createChatRequest: (token: string, targetUserId: number) =>
    apiFetch(
      "/chat-requests",
      {
        method: "POST",
        body: JSON.stringify({ targetUserId }),
      },
      token,
    ),
  updateChatRequest: (token: string, id: number, action: "APPROVE" | "REJECT") =>
    apiFetch(
      `/chat-requests/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ action }),
      },
      token,
    ),
  getConversation: (token: string, userId: number) =>
    apiFetch<ApiMessage[]>(`/messages/conversation?userId=${userId}`, {}, token),
  createMessage: (
    token: string,
    body: { toUserId: number; content: string; type?: "TEXT" | "IMAGE"; mediaUrl?: string },
  ) =>
    apiFetch<ApiMessage>(
      "/messages",
      {
        method: "POST",
        body: JSON.stringify(body),
      },
      token,
    ),
  uploadImage: async (token: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${apiBaseUrl}/uploads/image`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const payload = await response.json();
    if (!response.ok) {
      const message =
        (typeof payload?.message === "string" && payload.message) ||
        (Array.isArray(payload?.message) ? payload.message.join(", ") : null) ||
        "Image upload failed.";
      throw new ApiError(message, response.status);
    }

    return payload as { url: string; filename: string };
  },
};
