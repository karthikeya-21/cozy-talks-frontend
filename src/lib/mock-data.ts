import type { AuthUser, ChatMessage, ChatRequestItem, ChatUser } from "@/lib/types";

export const demoUser: AuthUser = {
  id: 1,
  name: "Karthikeya",
  email: "karthikeya@cozytalks.dev",
  avatarSeed: "K",
  avatarColor: "from-emerald-500 to-teal-600",
};

export const connectedUsers: ChatUser[] = [
  {
    id: 2,
    name: "Akhila",
    email: "akhila@example.com",
    status: "Online",
    lastSeen: "Online",
    avatarSeed: "A",
    avatarColor: "from-cyan-500 to-blue-600",
  },
  {
    id: 3,
    name: "Rahul",
    email: "rahul@example.com",
    status: "Offline",
    lastSeen: "Last Seen At 21:10",
    avatarSeed: "R",
    avatarColor: "from-fuchsia-500 to-violet-600",
  },
  {
    id: 4,
    name: "Sanjana",
    email: "sanjana@example.com",
    status: "Offline",
    lastSeen: "Last Seen At 22/04/2026 18:30",
    avatarSeed: "S",
    avatarColor: "from-amber-500 to-orange-600",
  },
];

export const discoverUsers: ChatUser[] = [
  {
    id: 5,
    name: "Madhav",
    email: "madhav@example.com",
    status: "Online",
    lastSeen: "Online",
    avatarSeed: "M",
    avatarColor: "from-rose-500 to-pink-600",
  },
  {
    id: 6,
    name: "Priya",
    email: "priya@example.com",
    status: "Offline",
    lastSeen: "Last Seen At 20:40",
    avatarSeed: "P",
    avatarColor: "from-indigo-500 to-sky-600",
  },
  {
    id: 7,
    name: "Niharika",
    email: "niharika@example.com",
    status: "Online",
    lastSeen: "Online",
    avatarSeed: "N",
    avatarColor: "from-lime-500 to-emerald-600",
  },
];

export const requests: ChatRequestItem[] = [
  {
    id: 1,
    fromUserId: 2,
    toUserId: 1,
    name: "Akhila",
    notificationType: "Receive Request",
    status: "Pending",
  },
  {
    id: 2,
    fromUserId: 1,
    toUserId: 6,
    name: "Priya",
    notificationType: "Send Request",
    status: "Pending",
  },
];

export const messagesByUserId: Record<number, ChatMessage[]> = {
  2: [
    {
      id: 1,
      fromUserId: 2,
      toUserId: 1,
      senderName: "Akhila",
      text: "Hey, this looks so much cleaner than the Laravel prototype already.",
      createdAt: "2026-04-23T18:05:00.000Z",
    },
    {
      id: 2,
      fromUserId: 1,
      toUserId: 2,
      senderName: "Karthikeya",
      text: "Nice. I’m rebuilding the UI first with sample data before wiring NestJS.",
      createdAt: "2026-04-23T18:08:00.000Z",
    },
    {
      id: 3,
      fromUserId: 2,
      toUserId: 1,
      senderName: "Akhila",
      text: "Perfect. The three-column layout still feels familiar.",
      createdAt: "2026-04-23T18:11:00.000Z",
    },
  ],
  3: [
    {
      id: 4,
      fromUserId: 3,
      toUserId: 1,
      senderName: "Rahul",
      text: "Once the backend is ready, let’s add seen receipts and image uploads.",
      createdAt: "2026-04-22T14:11:00.000Z",
    },
    {
      id: 5,
      fromUserId: 1,
      toUserId: 3,
      senderName: "Karthikeya",
      text: "Yep. I’m keeping space for those in the message composer.",
      createdAt: "2026-04-22T14:14:00.000Z",
    },
  ],
  4: [
    {
      id: 6,
      fromUserId: 4,
      toUserId: 1,
      senderName: "Sanjana",
      text: "Can you keep the profile and request flow from the current app?",
      createdAt: "2026-04-21T11:30:00.000Z",
    },
    {
      id: 7,
      fromUserId: 1,
      toUserId: 4,
      senderName: "Karthikeya",
      text: "Already included. We’ll just swap sample state for real APIs later.",
      createdAt: "2026-04-21T11:33:00.000Z",
    },
  ],
};

export const landingCards = [
  {
    title: "Developed By",
    description:
      "This reboot keeps the original CozyTalks identity, but reimagines it with a stronger frontend architecture for a resume-ready full stack build.",
    href: "https://kaarthikeya.me/port-folio/",
    icon: "/admin.svg",
  },
  {
    title: "Technology",
    description:
      "The new frontend is built with Next.js, TypeScript, Tailwind CSS, and JWT auth connected to a NestJS backend.",
    href: "https://nextjs.org/docs",
    icon: "/logo.png",
  },
  {
    title: "About CozyTalks",
    description:
      "CozyTalks lets users discover people, send requests, approve connections, and chat in real time with a focused privacy-first flow.",
    href: "/register",
    icon: "",
  },
  {
    title: "Usage",
    description:
      "Register, send a request, get approved, and start chatting. The layout, sections, and profile experience stay close to the original Laravel version.",
    href: "",
    icon: "",
  },
];
