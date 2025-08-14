export function getWebSocketUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_WS_BASE_URL || "ws://127.0.0.1:8888";
  return `${base}${path}`;
}