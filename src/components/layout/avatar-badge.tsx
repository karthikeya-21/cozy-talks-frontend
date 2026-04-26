import Image from "next/image";

import { cn } from "@/lib/utils";

interface AvatarBadgeProps {
  seed: string;
  color: string;
  avatarUrl?: string | null;
  className?: string;
}

export function AvatarBadge({ seed, color, avatarUrl, className }: AvatarBadgeProps) {
  return (
    <div
      className={cn(
        "relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br text-sm font-semibold text-white shadow-lg shadow-black/20",
        color,
        className,
      )}
    >
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt={`${seed} avatar`}
          fill
          className="object-cover"
          unoptimized
        />
      ) : (
        seed
      )}
    </div>
  );
}
