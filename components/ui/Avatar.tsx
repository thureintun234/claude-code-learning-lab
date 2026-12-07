import type { Member } from "@/lib/types";

export type AvatarSize = "xs" | "sm" | "md" | "lg";

/** Initials of the first two words of a name. */
export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/** A stable hue per member id, so a person keeps their colour everywhere. */
export function hueFor(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return (h * 67 + 205) % 360;
}

interface Props {
  /** The person to show. Without one the avatar is a dashed "+" placeholder (unassigned). */
  member?: Pick<Member, "id" | "name"> | null;
  size?: AvatarSize;
  className?: string;
}

/** Decorative initials disc. Always pair it with the person's name in text. */
export default function Avatar({ member, size = "sm", className = "" }: Props) {
  if (!member) {
    return (
      <span aria-hidden className={`avatar avatar-${size} avatar-empty ${className}`.trim()} data-initials="+" />
    );
  }
  return (
    <span
      aria-hidden
      className={`avatar avatar-${size} ${className}`.trim()}
      // Initials are drawn by CSS so they don't join the text of a button that also shows the name.
      data-initials={initials(member.name)}
      style={{ "--hue": hueFor(member.id) } as React.CSSProperties}
    />
  );
}
