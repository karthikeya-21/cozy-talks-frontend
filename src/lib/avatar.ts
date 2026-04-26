const avatarGradients = [
  "from-emerald-500 to-teal-600",
  "from-cyan-500 to-blue-600",
  "from-fuchsia-500 to-violet-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-indigo-500 to-sky-600",
  "from-lime-500 to-emerald-600",
];

export function getAvatarSeed(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || "?";
}

export function getAvatarColor(id: number) {
  return avatarGradients[id % avatarGradients.length];
}

export function formatPresence(status?: string, lastSeenAt?: string | null) {
  if (status === "ONLINE") {
    return "Online";
  }

  if (!lastSeenAt) {
    return "Offline";
  }

  const date = new Date(lastSeenAt);
  const now = new Date();
  const isSameDay = date.toDateString() === now.toDateString();
  const time = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  if (isSameDay) {
    return `Last Seen At ${time}`;
  }

  const day = date.toLocaleDateString([], {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return `Last Seen At ${day} ${time}`;
}
