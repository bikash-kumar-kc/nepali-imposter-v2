const SPECIAL_NAME_MATCHES = ["supriya", "priya", "riya"];

export function isSpecialName(name: string): boolean {
  const lower = name.trim().toLowerCase();
  return SPECIAL_NAME_MATCHES.some((m) => lower.includes(m));
}

type Props = {
  name: string;
  className?: string;
};

export default function PlayerName({ name, className }: Props) {
  const special = isSpecialName(name);
 return (
  <span
    className={`relative inline-flex items-center gap-1 ${className ?? ""}`}
  >
    {name}
    {special && " ✨"}
  </span>
);
}
