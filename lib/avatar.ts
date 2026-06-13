export function getDiceBearUrl(seed: string, style: string = "initials"): string {
  const encoded = encodeURIComponent(seed);
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encoded}`;
}

export function getAvatarUrl(photoUrl: string | null, name: string): string {
  if (photoUrl) return photoUrl;
  return getDiceBearUrl(name, "initials");
}
