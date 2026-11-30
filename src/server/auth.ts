import { ApiError } from "./errors.js";

function configuredRoomCode(): string {
  const code = process.env.GAME_ROOM_CODE?.trim().toLocaleUpperCase("en-US");
  if (!code || !/^[A-Z0-9]{4,16}$/.test(code)) {
    throw new ApiError(500, "Set GAME_ROOM_CODE to 4–16 letters or numbers.");
  }
  return code;
}

export function authorizeRoom(requestedCode: string): string {
  const configured = configuredRoomCode();
  if (requestedCode.trim().toLocaleUpperCase("en-US") !== configured) throw new ApiError(404, "Room not found.");
  return configured;
}

export function requireHost(request: Request): void {
  const expected = process.env.HOST_TOKEN;
  if (!expected || expected.length < 24) throw new ApiError(500, "Set HOST_TOKEN to a secret of at least 24 characters.");
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!supplied || supplied !== expected) throw new ApiError(401, "Host authorization required.");
}

export function turnDurationMs(): number {
  const configured = Number(process.env.TURN_DURATION_MS ?? 25_000);
  if (!Number.isInteger(configured) || configured < 1_000 || configured > 10 * 60_000) {
    throw new ApiError(500, "TURN_DURATION_MS must be between 1000 and 600000.");
  }
  return configured;
}
