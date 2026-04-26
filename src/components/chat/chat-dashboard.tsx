"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import {
  ChevronDown,
  Check,
  ImageIcon,
  LoaderCircle,
  MessageCircle,
  Paperclip,
  Search,
  Send,
  SmilePlus,
  UserPlus2,
  X,
} from "lucide-react";

import { api, ApiError, type ApiMessage } from "@/lib/api";
import {
  mapApiMessageToChatMessage,
  mapApiRequestToChatRequest,
  mapApiUserToChatUser,
} from "@/lib/mappers";
import { getChatSocket } from "@/lib/socket-client";
import { AvatarBadge } from "@/components/layout/avatar-badge";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { cn, formatChatTimestamp } from "@/lib/utils";
import type { ChatMessage, ChatRequestItem, ChatUser } from "@/lib/types";

export function ChatDashboard() {
  const {
    auth: { user, token },
    isReady,
  } = useAuth();
  const { showToast } = useToast();
  const socketRef = useRef<Socket | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const shouldStickToBottomRef = useRef(true);

  const [connectedUsers, setConnectedUsers] = useState<ChatUser[]>([]);
  const [discoverList, setDiscoverList] = useState<ChatUser[]>([]);
  const [requestItems, setRequestItems] = useState<ChatRequestItem[]>([]);
  const [messageMap, setMessageMap] = useState<Record<number, ChatMessage[]>>({});
  const [unreadCounts, setUnreadCounts] = useState<Record<number, number>>({});
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");
  const [connectedSearch, setConnectedSearch] = useState("");
  const [composerNote, setComposerNote] = useState("Send messages, images, and emoji from here.");
  const [showConnectedUsers, setShowConnectedUsers] = useState(true);
  const [showSidebarPanels, setShowSidebarPanels] = useState(true);
  const [isLoadingChat, setIsLoadingChat] = useState(true);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [pendingImage, setPendingImage] = useState<{
    file: File;
    previewUrl: string;
    name: string;
  } | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const emojiOptions = [
    "\u{1F600}",
    "\u{1F602}",
    "\u{1F60D}",
    "\u{1F525}",
    "\u{1F44D}",
    "\u{1F389}",
    "\u{1F60E}",
    "\u{1F64F}",
    "\u{1F4AC}",
    "\u{2728}",
  ];

  const activeChatUser = connectedUsers.find((chatUser) => chatUser.id === selectedUserId) ?? null;
  const activeMessages = useMemo(
    () => (selectedUserId ? messageMap[selectedUserId] ?? [] : []),
    [messageMap, selectedUserId],
  );

  const filteredConnectedUsers = useMemo(() => {
    const query = connectedSearch.trim().toLowerCase();
    if (!query) {
      return connectedUsers;
    }

    return connectedUsers.filter((chatUser) => chatUser.name.toLowerCase().includes(query));
  }, [connectedSearch, connectedUsers]);

  useEffect(() => {
    return () => {
      if (pendingImage) {
        URL.revokeObjectURL(pendingImage.previewUrl);
      }
    };
  }, [pendingImage]);

  const clearUnread = useCallback((userId: number | null) => {
    if (!userId) {
      return;
    }

    setUnreadCounts((current) => {
      if (!current[userId]) {
        return current;
      }

      const next = { ...current };
      delete next[userId];
      return next;
    });
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const container = messagesContainerRef.current;
    if (!container) {
      return;
    }

    container.scrollTo({
      top: container.scrollHeight,
      behavior,
    });
  }, []);

  const updateScrollState = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) {
      return;
    }

    const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
    const isNearBottom = distanceFromBottom < 72;
    shouldStickToBottomRef.current = isNearBottom;

    if (isNearBottom) {
      clearUnread(selectedUserId);
    }
  }, [clearUnread, selectedUserId]);

  const refreshSidebarData = useCallback(async (authToken: string, options?: { preserveSelection?: boolean }) => {
    const [connections, discover, requests] = await Promise.all([
      api.getConnections(authToken),
      api.discoverUsers(authToken),
      api.getChatRequests(authToken),
    ]);

    const mappedConnections = connections.map(mapApiUserToChatUser);
    setConnectedUsers(mappedConnections);
    setDiscoverList(discover.map(mapApiUserToChatUser));
    setRequestItems(requests.map(mapApiRequestToChatRequest));

    if (options?.preserveSelection === false) {
      setSelectedUserId(mappedConnections[0]?.id ?? null);
      return;
    }

    setSelectedUserId((current) => {
      if (!mappedConnections.length) {
        return null;
      }

      if (current && mappedConnections.some((item) => item.id === current)) {
        return current;
      }

      return mappedConnections[0]?.id ?? null;
    });
  }, []);

  useEffect(() => {
    if (!isReady || !token) {
      return;
    }

    let cancelled = false;

    async function loadChatData() {
      try {
        setIsLoadingChat(true);
        await refreshSidebarData(token);
      } catch (error) {
        if (cancelled) {
          return;
        }

        const message =
          error instanceof ApiError ? error.message : "Could not load chat data from the backend.";
        showToast({
          variant: "error",
          title: "Chat data failed to load",
          description: message,
        });
      } finally {
        if (!cancelled) {
          setIsLoadingChat(false);
        }
      }
    }

    void loadChatData();

    return () => {
      cancelled = true;
    };
  }, [isReady, refreshSidebarData, token, showToast]);

  useEffect(() => {
    if (!token) {
      return;
    }

    const socket = getChatSocket(token);
    socketRef.current = socket;

    const handleIncomingMessage = (message: ApiMessage) => {
      const mappedMessage = mapApiMessageToChatMessage(message);
      const otherUserId =
        mappedMessage.fromUserId === user.id ? mappedMessage.toUserId : mappedMessage.fromUserId;

      setMessageMap((current) => {
        const currentThread = current[otherUserId] ?? [];
        if (currentThread.some((item) => item.id === mappedMessage.id)) {
          return current;
        }

        return {
          ...current,
          [otherUserId]: [...currentThread, mappedMessage],
        };
      });

      if (mappedMessage.fromUserId !== user.id) {
        const shouldIncrementUnread =
          otherUserId !== selectedUserId || !shouldStickToBottomRef.current;

        if (shouldIncrementUnread) {
          setUnreadCounts((current) => ({
            ...current,
            [otherUserId]: (current[otherUserId] ?? 0) + 1,
          }));
        }
      }
    };

    const handlePresenceUpdate = (presence: {
      userId: number;
      status: "ONLINE" | "OFFLINE";
      lastSeenAt: string;
    }) => {
      const patchUser = (chatUser: ChatUser) =>
        chatUser.id === presence.userId
          ? mapApiUserToChatUser({
              id: chatUser.id,
              name: chatUser.name,
              email: chatUser.email,
              avatarUrl: chatUser.avatarUrl,
              status: presence.status,
              lastSeenAt: presence.lastSeenAt,
            })
          : chatUser;

      setConnectedUsers((current) => current.map(patchUser));
      setDiscoverList((current) => current.map(patchUser));
    };

    const refreshListsFromSocket = () => {
      void refreshSidebarData(token);
    };

    socket.on("message:received", handleIncomingMessage);
    socket.on("presence:update", handlePresenceUpdate);
    socket.on("chat-request:created", refreshListsFromSocket);
    socket.on("chat-request:updated", refreshListsFromSocket);

    return () => {
      socket.off("message:received", handleIncomingMessage);
      socket.off("presence:update", handlePresenceUpdate);
      socket.off("chat-request:created", refreshListsFromSocket);
      socket.off("chat-request:updated", refreshListsFromSocket);
    };
  }, [refreshSidebarData, selectedUserId, token, user.id]);

  useEffect(() => {
    if (!token || !selectedUserId) {
      return;
    }

    const targetUserId = selectedUserId;
    let cancelled = false;

    async function loadConversation() {
      try {
        setIsLoadingConversation(true);
        const conversation = await api.getConversation(token, targetUserId);
        if (cancelled) {
          return;
        }

        setMessageMap((current) => ({
          ...current,
          [targetUserId]: conversation.map(mapApiMessageToChatMessage),
        }));
      } catch (error) {
        const message =
          error instanceof ApiError ? error.message : "Could not load this conversation.";
        showToast({
          variant: "error",
          title: "Conversation failed to load",
          description: message,
        });
      } finally {
        if (!cancelled) {
          setIsLoadingConversation(false);
        }
      }
    }

    void loadConversation();

    return () => {
      cancelled = true;
    };
  }, [selectedUserId, showToast, token]);

  useEffect(() => {
    shouldStickToBottomRef.current = true;
    const behavior = isLoadingConversation ? "auto" : "smooth";
    const timer = window.setTimeout(() => {
      clearUnread(selectedUserId);
      scrollToBottom(behavior);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [clearUnread, isLoadingConversation, scrollToBottom, selectedUserId]);

  useEffect(() => {
    if (!selectedUserId || isLoadingConversation || !activeMessages.length) {
      return;
    }

    const lastMessage = activeMessages[activeMessages.length - 1];
    if (shouldStickToBottomRef.current || lastMessage.fromUserId === user.id) {
      const timer = window.setTimeout(() => {
        scrollToBottom("smooth");
      }, 0);

      return () => {
        window.clearTimeout(timer);
      };
    }
  }, [activeMessages, isLoadingConversation, scrollToBottom, selectedUserId, user.id]);

  function appendMessage(
    current: Record<number, ChatMessage[]>,
    userId: number,
    message: ChatMessage,
  ) {
    const currentThread = current[userId] ?? [];
    if (currentThread.some((item) => item.id === message.id)) {
      return current;
    }

    return {
      ...current,
      [userId]: [...currentThread, message],
    };
  }

  async function sendMessage() {
    if (!selectedUserId || !token) {
      return;
    }

    const content = messageText.trim();
    if (!content && !pendingImage) {
      return;
    }

    try {
      setIsSendingMessage(true);
      const socket = socketRef.current;
      let payload:
        | { toUserId: number; content: string; type: "TEXT" }
        | { toUserId: number; content: string; type: "IMAGE"; mediaUrl: string };

      if (pendingImage) {
        setIsUploadingImage(true);
        const uploaded = await api.uploadImage(token, pendingImage.file);
        payload = {
          toUserId: selectedUserId,
          content: content || "Image",
          type: "IMAGE",
          mediaUrl: uploaded.url,
        };
      } else {
        payload = {
          toUserId: selectedUserId,
          content,
          type: "TEXT",
        };
      }

      const message =
        socket?.connected
          ? await new Promise<ApiMessage>((resolve, reject) => {
              socket.timeout(5000).emit(
                "message:send",
                payload,
                (error: Error | null, response?: ApiMessage) => {
                  if (error || !response) {
                    reject(error ?? new Error("Message acknowledgement failed."));
                    return;
                  }

                  resolve(response);
                },
              );
            })
          : await api.createMessage(token, payload);

      const mappedMessage = mapApiMessageToChatMessage(message);
      setMessageMap((current) => appendMessage(current, selectedUserId, mappedMessage));
      setMessageText("");
      if (pendingImage) {
        URL.revokeObjectURL(pendingImage.previewUrl);
        setPendingImage(null);
        setComposerNote("Image sent.");
      }
      shouldStickToBottomRef.current = true;
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : pendingImage ? "Image could not be sent." : "Message could not be sent.";
      showToast({
        variant: "error",
        title: "Message failed",
        description: message,
      });
    } finally {
      setIsUploadingImage(false);
      setIsSendingMessage(false);
    }
  }

  async function requestUser(target: ChatUser) {
    if (!token) {
      return;
    }

    try {
      await api.createChatRequest(token, target.id);
      await refreshSidebarData(token);
      showToast({
        variant: "success",
        title: `Request sent to ${target.name}`,
        description: "Your request was sent successfully.",
      });
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Could not send the chat request.";
      showToast({
        variant: "error",
        title: "Request failed",
        description: message,
      });
    }
  }

  async function processRequest(id: number, status: "Approve" | "Reject") {
    if (!token) {
      return;
    }

    const item = requestItems.find((request) => request.id === id);

    try {
      await api.updateChatRequest(token, id, status === "Approve" ? "APPROVE" : "REJECT");
      await refreshSidebarData(token);

      showToast({
        variant: status === "Approve" ? "success" : "info",
        title: item ? `${item.name} request ${status === "Approve" ? "approved" : "rejected"}` : "Request updated",
        description: "The request was updated successfully.",
      });
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Could not process the request.";
      showToast({
        variant: "error",
        title: "Request update failed",
        description: message,
      });
    }
  }

  function selectChatUser(userId: number) {
    setSelectedUserId(userId);
    setShowConnectedUsers(false);
    setShowSidebarPanels(false);
    clearUnread(userId);
  }

  function handleEmojiDemo() {
    setShowEmojiPicker((current) => !current);
    setComposerNote("Pick an emoji to add it to your message.");
  }

  function handleImageDemo() {
    setComposerNote("Choose an image to upload and send.");
    imageInputRef.current?.click();
  }

  async function handleImageSelected(file: File | null) {
    if (!file || !token || !selectedUserId) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      showToast({
        variant: "error",
        title: "Invalid file",
        description: "Please choose an image file.",
      });
      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast({
        variant: "error",
        title: "Image too large",
        description: "Please choose an image smaller than 5 MB.",
      });
      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
      return;
    }

    if (pendingImage) {
      URL.revokeObjectURL(pendingImage.previewUrl);
    }

    setPendingImage({
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
    });
    setComposerNote("Image ready. Add a caption if you want, then press Send.");
    setShowEmojiPicker(false);

    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  }

  if (isLoadingChat) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/40 px-5 py-4 text-slate-100">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Loading chat workspace...
        </div>
      </div>
    );
  }

  return (
    <div className="py-3">
      <div className="mx-auto max-w-7xl px-2 sm:px-6 lg:px-8">
        <div className="rounded-[1.1rem] border border-white/10 bg-slate-900/45 p-2 shadow-2xl shadow-slate-950/20 backdrop-blur sm:rounded-[1.25rem] sm:p-3.5">
          <div className="mb-3 flex flex-col gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setShowConnectedUsers((current) => !current)}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white"
            >
              Connected Users
              <ChevronDown className={cn("h-4 w-4 transition", showConnectedUsers ? "rotate-180" : "")} />
            </button>
            <button
              type="button"
              onClick={() => setShowSidebarPanels((current) => !current)}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white"
            >
              Requests and Discover
              <ChevronDown className={cn("h-4 w-4 transition", showSidebarPanels ? "rotate-180" : "")} />
            </button>
          </div>
          <div className="grid gap-3 lg:grid-cols-[280px_minmax(0,1fr)_280px] lg:items-stretch lg:gap-4">
            <aside
              className={cn(
                "rounded-[1rem] bg-[#1f2937] p-3 text-slate-100 sm:rounded-[1.25rem] sm:p-4 lg:max-h-[calc(100dvh-8.5rem)] lg:overflow-hidden",
                !showConnectedUsers && "hidden lg:block",
              )}
            >
              <div className="mb-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Connected Users</p>
              </div>
              <div className="mb-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search"
                  value={connectedSearch}
                  onChange={(event) => setConnectedSearch(event.target.value)}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
                />
              </div>

              <div className="panel-scrollbar hide-scrollbar max-h-[52vh] space-y-3 overflow-y-auto pr-1 lg:max-h-[calc(100dvh-15rem)]">
                {filteredConnectedUsers.length === 0 ? (
                  <p className="rounded-xl bg-white/5 px-3 py-4 text-sm text-slate-400">
                    No connected users match that search.
                  </p>
                ) : (
                  filteredConnectedUsers.map((chatUser) => (
                    <button
                      key={chatUser.id}
                      type="button"
                      onClick={() => selectChatUser(chatUser.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition",
                        selectedUserId === chatUser.id
                          ? "border-emerald-400/40 bg-emerald-500/15 shadow-lg shadow-emerald-950/20"
                          : "border-transparent hover:bg-white/5",
                      )}
                    >
                      <AvatarBadge
                        seed={chatUser.avatarSeed}
                        color={chatUser.avatarColor}
                        avatarUrl={chatUser.avatarUrl}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-white">{chatUser.name}</p>
                          {unreadCounts[chatUser.id] ? (
                            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                              {unreadCounts[chatUser.id] > 9 ? "9+" : unreadCounts[chatUser.id]}
                            </span>
                          ) : null}
                        </div>
                        <p className="truncate text-xs text-slate-400">
                          {chatUser.status === "Online" ? chatUser.status : chatUser.lastSeen}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </aside>

            <section className="flex min-h-[28rem] flex-col overflow-hidden rounded-[1rem] bg-[#2f3136] text-slate-100 sm:min-h-[36rem] sm:rounded-[1.25rem] lg:max-h-[calc(100dvh-8.5rem)]">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5 sm:py-4">
                <div>
                  <h2 className="text-sm font-semibold text-white sm:text-base">
                    {activeChatUser ? (
                      <>
                        Chat with <span className="font-bold">{activeChatUser.name}</span>
                      </>
                    ) : (
                      "Messages"
                    )}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {activeChatUser
                      ? activeChatUser.status === "Online"
                        ? "Online"
                        : activeChatUser.lastSeen
                      : "Select a contact to start chatting"}
                  </p>
                </div>

                {activeChatUser ? (
                  <button
                    type="button"
                    onClick={() => setSelectedUserId(null)}
                    className="rounded-full bg-rose-500/15 p-2 text-rose-300 transition hover:bg-rose-500/25"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>

              <div className="chat-surface flex min-h-0 flex-1 flex-col">
                {activeChatUser ? (
                  <>
                    <div
                      ref={messagesContainerRef}
                      onScroll={updateScrollState}
                      className="panel-scrollbar hide-scrollbar min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6"
                    >
                      {isLoadingConversation ? (
                        <div className="flex h-full items-center justify-center text-slate-300">
                          <LoaderCircle className="h-5 w-5 animate-spin" />
                        </div>
                      ) : (
                        <ul className="mx-auto flex max-w-3xl flex-col gap-4 sm:gap-5">
                          {activeMessages.map((message) => {
                            const isCurrentUser = message.fromUserId === user.id;
                            const avatar = isCurrentUser
                              ? { seed: user.avatarSeed, color: user.avatarColor, avatarUrl: user.avatarUrl }
                              : {
                                  seed: activeChatUser.avatarSeed,
                                  color: activeChatUser.avatarColor,
                                  avatarUrl: activeChatUser.avatarUrl,
                                };

                            return (
                              <li
                                key={message.id}
                                className={cn(
                                  "flex items-end gap-2 sm:gap-3",
                                  isCurrentUser ? "justify-end" : "justify-start",
                                )}
                              >
                                {!isCurrentUser ? (
                                  <AvatarBadge
                                    seed={avatar.seed}
                                    color={avatar.color}
                                    avatarUrl={avatar.avatarUrl}
                                    className="h-9 w-9 text-[10px] sm:h-11 sm:w-11 sm:text-xs"
                                  />
                                ) : null}

                                <div
                                  className={cn(
                                    "max-w-[78%] rounded-[18px] px-3.5 py-3 text-sm shadow-lg shadow-black/10 sm:max-w-xs sm:px-4 md:max-w-md",
                                    isCurrentUser
                                      ? "rounded-br-md bg-white text-slate-900"
                                      : "rounded-bl-md bg-white text-slate-900",
                                  )}
                                >
                                  {message.type === "IMAGE" && message.mediaUrl ? (
                                    <div className="space-y-2">
                                      <button
                                        type="button"
                                        onClick={() => setLightboxUrl(message.mediaUrl ?? null)}
                                        className="block overflow-hidden rounded-xl"
                                      >
                                        <Image
                                          src={message.mediaUrl}
                                          alt="Uploaded chat media"
                                          width={240}
                                          height={180}
                                          className="h-auto max-w-full rounded-xl transition hover:scale-[1.01]"
                                          unoptimized
                                        />
                                      </button>
                                      {message.text && message.text !== "Image" ? <p>{message.text}</p> : null}
                                    </div>
                                  ) : (
                                    <p>{message.text}</p>
                                  )}
                                  <span className="mt-2 block text-[11px] italic text-slate-500">
                                    {message.senderName} - {formatChatTimestamp(message.createdAt)}
                                  </span>
                                </div>

                                {isCurrentUser ? (
                                  <AvatarBadge
                                    seed={avatar.seed}
                                    color={avatar.color}
                                    avatarUrl={avatar.avatarUrl}
                                    className="h-9 w-9 text-[10px] sm:h-11 sm:w-11 sm:text-xs"
                                  />
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>

                    <div className="border-t border-white/10 bg-slate-900/70 px-3 py-3 sm:px-6 sm:py-4">
                      <div className="mx-auto flex max-w-3xl flex-col gap-3">
                        <input
                          ref={imageInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(event) => handleImageSelected(event.target.files?.[0] ?? null)}
                        />
                        <div className="flex flex-wrap items-center gap-2 text-slate-300">
                          <button
                            type="button"
                            onClick={handleImageDemo}
                            className="rounded-xl bg-amber-400/90 p-2.5 text-slate-900 sm:p-3"
                          >
                            {isUploadingImage ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={handleEmojiDemo}
                            className="rounded-xl bg-sky-500/80 p-2.5 text-white sm:p-3"
                          >
                            <SmilePlus className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={handleImageDemo}
                            className="rounded-xl bg-white/10 p-2.5 text-white sm:p-3"
                          >
                            <Paperclip className="h-4 w-4" />
                          </button>
                          <div className="hidden min-h-12 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-400 sm:block">
                            {composerNote}
                          </div>
                        </div>
                        {pendingImage ? (
                          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                            <button
                              type="button"
                              onClick={() => setLightboxUrl(pendingImage.previewUrl)}
                              className="overflow-hidden rounded-xl"
                            >
                              <Image
                                src={pendingImage.previewUrl}
                                alt="Selected preview"
                                width={80}
                                height={80}
                                className="h-16 w-16 rounded-xl object-cover"
                                unoptimized
                              />
                            </button>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-white">{pendingImage.name}</p>
                              <p className="text-xs text-slate-400">Ready to send with your next message.</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (pendingImage) {
                                  URL.revokeObjectURL(pendingImage.previewUrl);
                                }
                                setPendingImage(null);
                                setComposerNote("Send messages, images, and emoji from here.");
                              }}
                              className="rounded-full bg-white/10 p-2 text-slate-200 transition hover:bg-white/15"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : null}
                        {showEmojiPicker ? (
                          <div className="grid grid-cols-5 gap-2 rounded-xl border border-white/10 bg-white/5 p-3 sm:grid-cols-10">
                            {emojiOptions.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => {
                                  setMessageText((current) => `${current}${emoji}`);
                                  setShowEmojiPicker(false);
                                }}
                                className="rounded-lg bg-white/5 px-2 py-2 text-lg transition hover:bg-white/10"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        ) : null}

                        <div className="flex flex-col gap-3 sm:flex-row">
                          <textarea
                            value={messageText}
                            onChange={(event) => setMessageText(event.target.value)}
                            placeholder="Type a message"
                            className="min-h-[64px] flex-1 rounded-xl border border-white/10 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 sm:min-h-[72px] sm:px-4"
                          />
                          <button
                            type="button"
                            onClick={sendMessage}
                            disabled={isSendingMessage || isUploadingImage}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                          >
                            {isSendingMessage || isUploadingImage ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                            {pendingImage ? "Send Image" : "Send"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-5 py-10 text-center sm:gap-5 sm:px-6 sm:py-12">
                    <Image
                      src="/cozytalks-removebg-preview.png"
                      alt="CozyTalks"
                      width={220}
                      height={220}
                      className="h-auto w-40 opacity-90"
                    />
                    <div>
                      <h3 className="text-xl font-semibold text-white">Messages</h3>
                      <p className="mt-2 max-w-md text-sm text-slate-300">
                        Select a contact to open the conversation.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            <aside className={cn("space-y-4 lg:max-h-[calc(100dvh-8.5rem)] lg:overflow-hidden", !showSidebarPanels && "hidden lg:block")}>
              <div className="rounded-[1rem] bg-[#2f3136] text-slate-100 sm:rounded-[1.25rem]">
                <div className="border-b border-white/10 px-4 py-3 sm:px-5 sm:py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Discover</p>
                  <h3 className="mt-1 text-base font-semibold">People</h3>
                </div>
                <div className="panel-scrollbar hide-scrollbar max-h-[286px] overflow-y-auto p-3">
                  {discoverList.length === 0 ? (
                    <p className="px-3 py-6 text-sm text-slate-400">No users available right now.</p>
                  ) : (
                    <ul className="space-y-3">
                      {discoverList.map((chatUser) => (
                        <li
                          key={chatUser.id}
                          className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-3"
                        >
                          <div className="flex items-center gap-3">
                            <AvatarBadge
                              seed={chatUser.avatarSeed}
                              color={chatUser.avatarColor}
                              avatarUrl={chatUser.avatarUrl}
                              className="h-10 w-10 text-xs"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-white">{chatUser.name}</p>
                              <p className="truncate text-xs text-slate-400">{chatUser.email}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => requestUser(chatUser)}
                            className="rounded-lg bg-blue-500 p-2 text-white transition hover:bg-blue-400"
                          >
                            <UserPlus2 className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="rounded-[1rem] bg-[#2f3136] text-slate-100 sm:rounded-[1.25rem]">
                <div className="border-b border-white/10 px-4 py-3 sm:px-5 sm:py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Notifications</p>
                  <h3 className="mt-1 text-base font-semibold">Requests</h3>
                </div>
                <div className="panel-scrollbar hide-scrollbar max-h-[286px] overflow-y-auto p-3">
                  {requestItems.length === 0 ? (
                    <p className="px-3 py-6 text-sm text-slate-400">No pending requests.</p>
                  ) : (
                    <ul className="space-y-3">
                      {requestItems.map((item) => (
                        <li key={item.id} className="rounded-xl bg-white/5 px-3 py-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex gap-3">
                              <div className="mt-1 rounded-full bg-emerald-500/15 p-2 text-emerald-300">
                                <MessageCircle className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-white">{item.name}</p>
                                <p className="text-xs text-slate-400">{item.notificationType}</p>
                              </div>
                            </div>

                            {item.notificationType === "Receive Request" ? (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => processRequest(item.id, "Approve")}
                                  className="rounded-lg bg-blue-500 p-2 text-white transition hover:bg-blue-400"
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => processRequest(item.id, "Reject")}
                                  className="rounded-lg bg-rose-500 p-2 text-white transition hover:bg-rose-400"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <span className="rounded-full bg-sky-500/15 px-3 py-1 text-xs text-sky-300">
                                Sent
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {lightboxUrl ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/85 px-4 py-6"
          onClick={() => setLightboxUrl(null)}
        >
          <div className="relative w-full max-w-4xl" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-slate-950/70 p-2 text-white transition hover:bg-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-slate-950/80 p-2 shadow-2xl shadow-black/40">
              <Image
                src={lightboxUrl}
                alt="Expanded preview"
                width={1200}
                height={900}
                className="h-auto max-h-[80vh] w-full rounded-[1.1rem] object-contain"
                unoptimized
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
