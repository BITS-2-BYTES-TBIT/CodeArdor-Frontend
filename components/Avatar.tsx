"use client";

import { getAvatarUrl } from "@/lib/avatar";

interface AvatarProps {
  photoUrl: string | null;
  name: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses: Record<string, string> = {
  xs: "w-7 h-7",
  sm: "w-10 h-10",
  md: "w-16 h-16",
  lg: "w-24 h-24",
};

export default function Avatar({ photoUrl, name, size = "md", className = "" }: AvatarProps) {
  const src = getAvatarUrl(photoUrl, name);

  return (
    <div className={`avatar ${className}`}>
      <div className={`${sizeClasses[size]} rounded-full ${photoUrl ? "" : "bg-primary/10 border border-primary/20"}`}>
        <img
          src={src}
          alt={name}
          className="rounded-full object-cover"
          onError={(e) => {
            e.currentTarget.src = getAvatarUrl(null, name);
          }}
        />
      </div>
    </div>
  );
}
