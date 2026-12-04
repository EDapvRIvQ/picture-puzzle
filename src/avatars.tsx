import type { ReactNode } from "react";

export const AVATAR_IDS = [
  "fox",
  "bear",
  "cat",
  "turtle",
  "hedgehog",
  "bunny",
  "panda",
  "duck",
  "moose",
  "goose",
  "lion",
  "penguin",
  "seal",
  "whale",
  "zebra",
  "koala",
] as const;

export type AvatarId = (typeof AVATAR_IDS)[number];

export function hasAvatar(id: string): id is AvatarId {
  return (AVATAR_IDS as readonly string[]).includes(id);
}

type PortraitProps = {
  fill: string;
  ears: ReactNode;
  extra?: ReactNode;
  eyes?: ReactNode;
};

function Portrait({ fill, ears, extra, eyes }: PortraitProps) {
  return (
    <>
      {ears}
      <circle cx="32" cy="36" r="18" fill={fill} />
      {extra}
      {eyes ?? (
        <>
          <circle cx="26" cy="34" r="2.2" fill="#2c2118" />
          <circle cx="38" cy="34" r="2.2" fill="#2c2118" />
        </>
      )}
      <path d="M27 42c2 3 8 3 10 0" fill="none" stroke="#2c2118" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function drawAvatar(id: AvatarId): ReactNode {
  switch (id) {
    case "fox":
      return (
        <Portrait
          fill="#f08a3c"
          ears={
            <>
              <polygon points="16,28 22,8 30,26" fill="#f08a3c" />
              <polygon points="48,28 42,8 34,26" fill="#f08a3c" />
            </>
          }
          extra={<ellipse cx="32" cy="40" rx="7" ry="5" fill="#fff6ea" />}
        />
      );
    case "bear":
      return (
        <Portrait
          fill="#a56a45"
          ears={
            <>
              <circle cx="16" cy="20" r="8" fill="#a56a45" />
              <circle cx="48" cy="20" r="8" fill="#a56a45" />
              <circle cx="16" cy="20" r="4" fill="#e7c3a5" />
              <circle cx="48" cy="20" r="4" fill="#e7c3a5" />
            </>
          }
          extra={<ellipse cx="32" cy="40" rx="6" ry="4" fill="#e7c3a5" />}
        />
      );
    case "cat":
      return (
        <Portrait
          fill="#f2c14e"
          ears={
            <>
              <polygon points="14,30 20,10 30,26" fill="#f2c14e" />
              <polygon points="50,30 44,10 34,26" fill="#f2c14e" />
            </>
          }
          extra={
            <>
              <path d="M12 36h8M44 36h8M14 40h6M44 40h6" stroke="#2c2118" strokeWidth="1.5" strokeLinecap="round" />
              <polygon points="32,38 29,42 35,42" fill="#e07a3d" />
            </>
          }
        />
      );
    case "turtle":
      return (
        <Portrait
          fill="#6db86a"
          ears={<ellipse cx="32" cy="18" rx="16" ry="10" fill="#3e8f55" />}
          extra={<ellipse cx="32" cy="44" rx="8" ry="3" fill="#d9f3c8" />}
        />
      );
    case "hedgehog":
      return (
        <Portrait
          fill="#e0b07a"
          ears={
            <>
              <polygon points="18,24 22,8 28,22" fill="#c47b4a" />
              <polygon points="30,20 32,6 36,20" fill="#c47b4a" />
              <polygon points="42,22 48,8 50,24" fill="#c47b4a" />
            </>
          }
          extra={<ellipse cx="36" cy="40" rx="5" ry="3.5" fill="#fff6ea" />}
        />
      );
    case "bunny":
      return (
        <Portrait
          fill="#f3b6c8"
          ears={
            <>
              <ellipse cx="24" cy="16" rx="6" ry="14" fill="#f3b6c8" />
              <ellipse cx="40" cy="16" rx="6" ry="14" fill="#f3b6c8" />
              <ellipse cx="24" cy="16" rx="3" ry="9" fill="#ffd7e4" />
              <ellipse cx="40" cy="16" rx="3" ry="9" fill="#ffd7e4" />
            </>
          }
        />
      );
    case "panda":
      return (
        <Portrait
          fill="#fffaf3"
          ears={
            <>
              <circle cx="16" cy="20" r="8" fill="#2c2118" />
              <circle cx="48" cy="20" r="8" fill="#2c2118" />
            </>
          }
          eyes={
            <>
              <ellipse cx="26" cy="35" rx="5" ry="4" fill="#2c2118" />
              <ellipse cx="38" cy="35" rx="5" ry="4" fill="#2c2118" />
              <circle cx="27" cy="34" r="1.4" fill="#fffaf3" />
              <circle cx="39" cy="34" r="1.4" fill="#fffaf3" />
            </>
          }
        />
      );
    case "duck":
      return (
        <Portrait
          fill="#f2c14e"
          ears={<ellipse cx="32" cy="16" rx="8" ry="5" fill="#f2c14e" />}
          extra={<ellipse cx="40" cy="40" rx="8" ry="4" fill="#ef7d32" />}
        />
      );
    case "moose":
      return (
        <Portrait
          fill="#8a5a32"
          ears={
            <>
              <path d="M18 24c-8-2-12-12-8-16 4 2 6 8 8 12" fill="none" stroke="#6b4426" strokeWidth="3" strokeLinecap="round" />
              <path d="M46 24c8-2 12-12 8-16-4 2-6 8-8 12" fill="none" stroke="#6b4426" strokeWidth="3" strokeLinecap="round" />
            </>
          }
          extra={<ellipse cx="32" cy="42" rx="8" ry="5" fill="#c48a5a" />}
        />
      );
    case "goose":
      return (
        <Portrait
          fill="#fffaf3"
          ears={<ellipse cx="32" cy="18" rx="10" ry="6" fill="#fffaf3" />}
          extra={<ellipse cx="42" cy="38" rx="9" ry="4" fill="#ef7d32" />}
        />
      );
    case "lion":
      return (
        <Portrait
          fill="#f2c14e"
          ears={<circle cx="32" cy="34" r="26" fill="#e0a106" />}
        />
      );
    case "penguin":
      return (
        <Portrait
          fill="#2c2118"
          ears={<ellipse cx="32" cy="14" rx="8" ry="5" fill="#2c2118" />}
          extra={<ellipse cx="32" cy="42" rx="10" ry="8" fill="#fffaf3" />}
          eyes={
            <>
              <circle cx="26" cy="32" r="2.2" fill="#fffaf3" />
              <circle cx="38" cy="32" r="2.2" fill="#fffaf3" />
            </>
          }
        />
      );
    case "seal":
      return (
        <Portrait
          fill="#8aa4b3"
          ears={
            <>
              <ellipse cx="12" cy="42" rx="6" ry="4" fill="#8aa4b3" />
              <ellipse cx="52" cy="42" rx="6" ry="4" fill="#8aa4b3" />
            </>
          }
          extra={<ellipse cx="32" cy="40" rx="4" ry="2.5" fill="#5c7380" />}
        />
      );
    case "whale":
      return (
        <Portrait
          fill="#5c8fd6"
          ears={
            <>
              <path d="M8 40c8 8 14 4 16-2" fill="#5c8fd6" />
              <path d="M30 12c2 6 2 6 0 10" fill="none" stroke="#9fd4f5" strokeWidth="2" strokeLinecap="round" />
            </>
          }
          extra={<circle cx="26" cy="34" r="2.2" fill="#fffaf3" />}
          eyes={<circle cx="38" cy="34" r="2.2" fill="#2c2118" />}
        />
      );
    case "zebra":
      return (
        <Portrait
          fill="#fffaf3"
          ears={
            <>
              <polygon points="16,30 22,10 30,26" fill="#2c2118" />
              <polygon points="48,30 42,10 34,26" fill="#2c2118" />
              <polygon points="19,28 23,14 27,26" fill="#fffaf3" />
              <polygon points="45,28 41,14 37,26" fill="#fffaf3" />
            </>
          }
          extra={
            <>
              <path d="M22 30h20M21 37h22M24 45h16" stroke="#2c2118" strokeWidth="2.4" strokeLinecap="round" />
              <ellipse cx="32" cy="42" rx="5" ry="3" fill="#2c2118" />
            </>
          }
        />
      );
    case "koala":
      return (
        <Portrait
          fill="#b7c0c4"
          ears={
            <>
              <circle cx="14" cy="22" r="10" fill="#b7c0c4" />
              <circle cx="50" cy="22" r="10" fill="#b7c0c4" />
              <circle cx="14" cy="22" r="5" fill="#f3b6c8" />
              <circle cx="50" cy="22" r="5" fill="#f3b6c8" />
            </>
          }
          extra={<ellipse cx="32" cy="40" rx="7" ry="5" fill="#6d767a" />}
        />
      );
    default: {
      const unexpected: never = id;
      throw new Error(`Unknown avatar ${String(unexpected)}`);
    }
  }
}

export function FunAvatar({ id }: { id: string }) {
  if (!hasAvatar(id)) return null;
  return (
    <svg className="fun-avatar" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="31" fill="#fff6ea" stroke="#ead8c2" strokeWidth="2" />
      {drawAvatar(id)}
    </svg>
  );
}
