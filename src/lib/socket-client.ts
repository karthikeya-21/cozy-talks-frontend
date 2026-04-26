"use client";

import { io, Socket } from "socket.io-client";

import { socketBaseUrl } from "@/lib/api";

let socket: Socket | null = null;
let socketToken: string | null = null;

export function getChatSocket(token: string) {
  if (socket) {
    const tokenChanged = socketToken !== token;
    socket.auth = {
      token,
    };
    socketToken = token;

    if (tokenChanged && socket.connected) {
      socket.disconnect();
    }

    if (!socket.connected) {
      socket.connect();
    }
    return socket;
  }

  socket = io(`${socketBaseUrl}/chat`, {
    autoConnect: true,
    transports: ["websocket"],
    auth: {
      token,
    },
  });
  socketToken = token;

  return socket;
}

export function disconnectChatSocket() {
  if (!socket) {
    return;
  }

  socket.disconnect();
  socket = null;
  socketToken = null;
}
